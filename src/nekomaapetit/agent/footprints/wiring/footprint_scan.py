"""Registers ``nekomaapetit.footprint_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.client_config import parse_custom_param
from nekomaapetit.agent.layers.l1 import runtime_adapter
from nekomaapetit.agent.footprints.l2.journal import Journal
from nekomaapetit.agent.footprints.l3.journal import FootprintMacros
from nekomaapetit.agent.footprints.l4.footprint_scan import footprint_scan_task
from nekomaapetit.agent.registration import agent_action


def assemble(context) -> FootprintMacros:
    return FootprintMacros(Journal(runtime_adapter.runtime_ops(context)))


@agent_action("nekomaapetit.footprint_scan")
class FootprintScanAction(CustomAction):
    def run(self, context, argv):
        params = parse_custom_param(argv.custom_action_param, "常驻足迹扫描参数")
        return footprint_scan_task(assemble(context), params)
