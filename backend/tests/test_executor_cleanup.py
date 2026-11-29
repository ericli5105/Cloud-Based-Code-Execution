import errno
import socket
import sys
import unittest
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

import executor
from executor import ExecutionUnavailable, _ExecutionState, cleanup_execution, close_output_stream


class RecordingStream:
    """Stand in for Docker's attach stream and record how often it is closed."""

    def __init__(self, error=None):
        self.error = error
        self.close_calls = 0

    def close(self):
        self.close_calls += 1
        if self.error is not None:
            raise self.error


class DisconnectedSocketStream:
    """Close path used by Docker: shutdown a socket whose peer is already gone."""

    def __init__(self):
        connected, peer = socket.socketpair()
        peer.close()
        self._socket = connected
        self.close_calls = 0

    def close(self):
        self.close_calls += 1
        try:
            self._socket.shutdown(socket.SHUT_RDWR)
        finally:
            self._socket.close()


class Container:
    def __init__(self):
        self.removed = False

    def remove(self, force, v):
        self.removed = True


class Api:
    def __init__(self):
        self.timeout = None
        self.removed_names = []

    def remove_container(self, name, force, v):
        self.removed_names.append(name)


class Client:
    def __init__(self):
        self.api = Api()
        self.closed = False

    def close(self):
        self.closed = True


class Worker:
    def __init__(self, alive=False):
        self.alive = alive
        self.join_timeouts = []

    def join(self, timeout):
        self.join_timeouts.append(timeout)

    def is_alive(self):
        return self.alive


def completed_state(stream, reader_alive=False):
    state = _ExecutionState()
    state.completed = True
    state.client = Client()
    state.deadline_client = Client()
    state.container = Container()
    state.container_name = "code-execution-test"
    state.stream = stream
    state.reader = Worker(alive=reader_alive)
    state.reader_started = True
    state.watchdog = Worker()
    state.watchdog_started = True
    return state


class CloseOutputStreamTests(unittest.TestCase):
    def test_disconnected_socket_is_not_a_cleanup_failure(self):
        stream = DisconnectedSocketStream()

        close_output_stream(stream)

        self.assertEqual(stream.close_calls, 1)

    def test_explicit_enotconn_is_ignored_and_can_be_repeated(self):
        stream = RecordingStream(OSError(errno.ENOTCONN, "Socket is not connected"))

        close_output_stream(stream)
        close_output_stream(stream)

        self.assertEqual(stream.close_calls, 2)

    def test_unrelated_socket_error_propagates(self):
        stream = RecordingStream(OSError(errno.ECONNRESET, "Connection reset by peer"))

        with self.assertRaises(OSError) as raised:
            close_output_stream(stream)

        self.assertEqual(raised.exception.errno, errno.ECONNRESET)
        self.assertEqual(stream.close_calls, 1)

    def test_missing_stream_is_a_no_op(self):
        close_output_stream(None)


class CleanupExecutionTests(unittest.TestCase):
    def test_completed_run_survives_already_disconnected_output_stream(self):
        stream = DisconnectedSocketStream()
        state = completed_state(stream)
        container = state.container

        recovered = cleanup_execution(state)

        self.assertTrue(recovered)
        self.assertEqual(stream.close_calls, 1)
        self.assertIsNone(state.stream)
        self.assertTrue(container.removed)
        self.assertIsNone(state.container)
        self.assertEqual(state.client.api.removed_names, [])
        self.assertFalse(state.cleanup_failed)
        self.assertFalse(state.worker_cleanup_failed)
        self.assertTrue(state.client.closed)
        self.assertTrue(state.deadline_client.closed)
        self.assertEqual(state.reader.join_timeouts, [
            executor.config.DOCKER_API_TIMEOUT,
            executor.config.DOCKER_API_TIMEOUT,
        ])

    def test_completed_run_closes_injected_enotconn_stream_once(self):
        stream = RecordingStream(OSError(errno.ENOTCONN, "Socket is not connected"))
        state = completed_state(stream)

        self.assertTrue(cleanup_execution(state))
        self.assertEqual(stream.close_calls, 1)

    def test_partial_startup_closes_disconnected_stream_once(self):
        stream = DisconnectedSocketStream()
        state = _ExecutionState()
        state.client = Client()
        state.stream = stream

        self.assertTrue(cleanup_execution(state))
        self.assertEqual(stream.close_calls, 1)
        self.assertIsNone(state.stream)
        self.assertTrue(state.client.closed)

    def test_unrelated_socket_error_prevents_a_successful_result(self):
        stream = RecordingStream(OSError(errno.ECONNRESET, "Connection reset by peer"))
        state = completed_state(stream)
        container = state.container

        with self.assertRaises(OSError) as raised:
            cleanup_execution(state)

        self.assertEqual(raised.exception.errno, errno.ECONNRESET)
        self.assertEqual(stream.close_calls, 1)
        self.assertTrue(container.removed)
        self.assertTrue(state.client.closed)
        self.assertTrue(state.reader.join_timeouts)

    def test_reader_that_stays_alive_is_still_a_cleanup_failure(self):
        stream = RecordingStream(OSError(errno.ENOTCONN, "Socket is not connected"))
        state = completed_state(stream, reader_alive=True)

        with self.assertRaises(ExecutionUnavailable):
            cleanup_execution(state)

        self.assertEqual(stream.close_calls, 1)
        self.assertTrue(state.worker_cleanup_failed)


if __name__ == "__main__":
    unittest.main()
