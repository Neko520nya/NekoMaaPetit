"""Registers ``neko520nya.next.album_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from neko520nya.agent.client_config import parse_custom_param
from neko520nya.agent.next.l1 import runtime_adapter
from neko520nya.agent.next.l2.album import AlbumVision
from neko520nya.agent.next.l3.album import AlbumMacros
from neko520nya.agent.next.l4.album_scan import album_scan_task
from neko520nya.agent.registration import agent_action


def assemble(context) -> AlbumMacros:
    return AlbumMacros(AlbumVision(runtime_adapter.runtime_ops(context)))


@agent_action("neko520nya.next.album_scan")
class AlbumScanAction(CustomAction):
    def run(self, context, argv):
        params = parse_custom_param(argv.custom_action_param, "图鉴同步参数")
        return album_scan_task(assemble(context), params)
