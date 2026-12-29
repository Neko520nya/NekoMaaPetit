"""Deprecated compatibility shim for ``python -m neko520nya.mcp``.

TODO: Remove this shim in v0.4.0 (track via follow-up deprecation issue).
"""
import sys

from neko520nya.mcp import main

if __name__ == "__main__":
    print(
        "Warning: ai/mcp_server.py is deprecated and will be removed in v0.4.0; "
        "use `python -m neko520nya.mcp` instead.",
        file=sys.stderr,
    )
    main()
