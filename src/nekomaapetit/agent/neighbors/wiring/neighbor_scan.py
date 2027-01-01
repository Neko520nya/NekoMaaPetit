"""Registers ``nekomaapetit.neighbor_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.client_config import parse_custom_param
from nekomaapetit.agent.layers.l1 import runtime_adapter
from nekomaapetit.agent.neighbors.gifts import gift_icons, neighbor_gifts
from nekomaapetit.agent.neighbors.l2.neighbors import NeighborVision
from nekomaapetit.agent.neighbors.l3.neighbors import NeighborMacros
from nekomaapetit.agent.neighbors.l4.neighbor_scan import neighbor_scan_task
from nekomaapetit.agent.registration import agent_action


def assemble(context) -> NeighborMacros:
    return NeighborMacros(NeighborVision(runtime_adapter.runtime_ops(context), gift_icons()), neighbor_gifts())


@agent_action("nekomaapetit.neighbor_scan")
class NeighborScanAction(CustomAction):
    def run(self, context, argv):
        params = parse_custom_param(argv.custom_action_param, "友邻喜好扫描参数")
        return neighbor_scan_task(assemble(context), params)
