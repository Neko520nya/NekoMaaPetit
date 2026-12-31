"""Registers ``nekomaapetit.next.bag_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.backpack.l2.backpack import BackpackVision
from nekomaapetit.agent.backpack.l3.backpack import BackpackMacros
from nekomaapetit.agent.backpack.l4.backpack_scan import backpack_scan_task
from nekomaapetit.agent.client_config import parse_custom_param
from nekomaapetit.agent.layers.l1 import runtime_adapter
from nekomaapetit.agent.registration import agent_action
from nekomaapetit.agent.shared.item_lists import backpack_goods, living_items


def assemble(context) -> BackpackMacros:
    return BackpackMacros(BackpackVision(runtime_adapter.runtime_ops(context)), {**backpack_goods(), **living_items()})


@agent_action("nekomaapetit.next.bag_scan")
class BackpackScanAction(CustomAction):
    def run(self, context, argv):
        params = parse_custom_param(argv.custom_action_param, "背包扫描参数")
        return backpack_scan_task(assemble(context), params)
