"""Registers ``nekomaapetit.next.album_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.album.catalog import listed_names
from nekomaapetit.agent.album.l2.album import AlbumVision
from nekomaapetit.agent.album.l3.album import AlbumMacros
from nekomaapetit.agent.album.l4.album_scan import album_scan_task
from nekomaapetit.agent.client_config import parse_custom_param
from nekomaapetit.agent.layers.l1 import runtime_adapter
from nekomaapetit.agent.registration import agent_action


def assemble(context) -> AlbumMacros:
    return AlbumMacros(AlbumVision(runtime_adapter.runtime_ops(context)))


@agent_action("nekomaapetit.next.album_scan")
class AlbumScanAction(CustomAction):
    def run(self, context, argv):
        params = parse_custom_param(argv.custom_action_param, "图鉴同步参数")
        return album_scan_task(assemble(context), params, listed=listed_names)
