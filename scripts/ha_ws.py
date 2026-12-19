"""Run Home Assistant WebSocket commands from inside the SSH add-on, standard library only.

The deploy script pipes this file to `python3 -` over `ssh ha`. It authenticates with the add-on's own
SUPERVISOR_TOKEN (only set in login shells, hence `. /etc/profile.d/homeassistant.sh` before the call),
so no token is stored or seen on the PC.

    python3 - '[{"type": "lovelace/resources"}]'   -> prints a JSON list with one result per command
"""
import base64
import json
import os
import socket
import struct
import sys

SUPERVISOR_HOST = "supervisor"
WEBSOCKET_PATH = "/core/websocket"
OPCODE_TEXT_FINAL = 0x81
MASK_BIT = 0x80
LENGTH_16_BIT = 126
LENGTH_64_BIT = 127
MAX_SHORT_LENGTH = 65536


def send_frame(sock, text):
    """Client frames must be masked (RFC 6455, 5.3)."""
    data = text.encode()
    header = bytearray([OPCODE_TEXT_FINAL])
    if len(data) < LENGTH_16_BIT:
        header.append(MASK_BIT | len(data))
    elif len(data) < MAX_SHORT_LENGTH:
        header.append(MASK_BIT | LENGTH_16_BIT)
        header += struct.pack(">H", len(data))
    else:
        header.append(MASK_BIT | LENGTH_64_BIT)
        header += struct.pack(">Q", len(data))
    mask = os.urandom(4)
    header += mask
    sock.sendall(bytes(header) + bytes(byte ^ mask[index % 4] for index, byte in enumerate(data)))


def receive_exact(sock, count):
    buffer = b""
    while len(buffer) < count:
        chunk = sock.recv(count - len(buffer))
        if not chunk:
            raise EOFError("connection closed")
        buffer += chunk
    return buffer


def receive_message(sock):
    payload = b""
    while True:
        first, second = receive_exact(sock, 2)
        length = second & 0x7F
        if length == LENGTH_16_BIT:
            length = struct.unpack(">H", receive_exact(sock, 2))[0]
        elif length == LENGTH_64_BIT:
            length = struct.unpack(">Q", receive_exact(sock, 8))[0]
        payload += receive_exact(sock, length)
        if first & 0x80:
            return json.loads(payload)


def connect():
    sock = socket.create_connection((SUPERVISOR_HOST, 80))
    key = base64.b64encode(os.urandom(16)).decode()
    request = (
        f"GET {WEBSOCKET_PATH} HTTP/1.1\r\nHost: {SUPERVISOR_HOST}\r\nUpgrade: websocket\r\n"
        f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
    )
    sock.sendall(request.encode())
    response = b""
    while b"\r\n\r\n" not in response:
        response += sock.recv(1)
    if b" 101 " not in response.split(b"\r\n")[0]:
        sys.exit("WebSocket upgrade failed: %r" % response[:100])
    receive_message(sock)
    send_frame(sock, json.dumps({"type": "auth", "access_token": os.environ["SUPERVISOR_TOKEN"]}))
    if receive_message(sock).get("type") != "auth_ok":
        sys.exit("WebSocket authentication failed")
    return sock


def main():
    commands = json.loads(sys.argv[1])
    sock = connect()
    results = []
    for message_id, command in enumerate(commands, start=1):
        send_frame(sock, json.dumps({"id": message_id, **command}))
        while True:
            message = receive_message(sock)
            if message.get("id") == message_id and message.get("type") == "result":
                break
        results.append({"success": message.get("success"), "result": message.get("result"),
                        "error": message.get("error")})
    print(json.dumps(results, ensure_ascii=False))


main()
