from contextlib import nullcontext
import io
import os
from pathlib import Path
import sys

if isinstance(sys.stdout, io.TextIOWrapper):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if isinstance(sys.stderr, io.TextIOWrapper):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from nekomaapetit.agent.run_plan import standalone_entry
from nekomaapetit.agent.runtime_paths import data_directory
from nekomaapetit.paths import app_root

project_dir = app_root()
data_dir = data_directory(project_dir)

if not os.environ.get("MAAFW_BINARY_PATH"):
    for maafw_dir in (project_dir / "maafw", Path.cwd() / "maafw"):
        if maafw_dir.is_dir():
            os.environ["MAAFW_BINARY_PATH"] = str(maafw_dir)
            break

from nekomaapetit.agent.image_ocr import OCRWorker, ocr_worker


def _register_other_actions() -> None:
    import nekomaapetit.agent.action.auto_recovery
    import nekomaapetit.agent.action.bazaar_bridge_fishing
    import nekomaapetit.agent.action.beachcombing
    import nekomaapetit.agent.action.claim_tasks
    import nekomaapetit.agent.action.close_game
    import nekomaapetit.agent.action.coastal_fishing
    import nekomaapetit.agent.action.coastal_route_test
    import nekomaapetit.agent.action.custom_movement
    import nekomaapetit.agent.action.daily_tasks
    import nekomaapetit.agent.action.exploration
    import nekomaapetit.agent.action.flower_placement
    import nekomaapetit.agent.action.game_key
    import nekomaapetit.agent.action.glenn_sell
    import nekomaapetit.agent.action.inland_lake_fishing
    import nekomaapetit.agent.action.pond_route
    import nekomaapetit.agent.action.island_map
    import nekomaapetit.agent.action.map_player_locate
    import nekomaapetit.agent.action.minimap_goto
    import nekomaapetit.agent.action.motion_calibrate_action
    import nekomaapetit.agent.action.music_play
    import nekomaapetit.agent.action.npc_chat
    import nekomaapetit.agent.action.npc_visit
    import nekomaapetit.agent.action.open_meteors
    import nekomaapetit.agent.action.recipe_explore
    import nekomaapetit.agent.action.recipe_hint
    import nekomaapetit.agent.action.shop_bulk_buy
    import nekomaapetit.agent.action.shop_item_scan
    import nekomaapetit.agent.action.star_visit
    import nekomaapetit.agent.action.start_game
    import nekomaapetit.agent.action.tree_chopping
    import nekomaapetit.agent.action.tree_chopping_pickup
    import nekomaapetit.agent.album.wiring.album_scan  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.backpack.wiring.backpack_scan  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.footprints.wiring.footprint_scan
    import nekomaapetit.agent.neighbors.wiring.neighbor_scan  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.cooking.wiring.inventory_scan  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.cooking.wiring.recipe_scan  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.cooking.wiring.auto_cook  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.cooking.wiring.value_cook  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.crafting.wiring.craft_queue  # refactored edition (nekomaapetit.agent.layers)
    import nekomaapetit.agent.recognition.ui_template


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("Usage: python -m nekomaapetit.agent <socket_id>")

    # Only a single-entry workbench owns its agent for exactly one task.
    # Start its isolated recognizer before importing Maa and the action graph.
    shop = standalone_entry() == "NekoMaaPetit_GlennFood"
    with ocr_worker(project_dir / "resource") if shop else nullcontext() as prepared:
        _serve(sys.argv[-1], prepared)


def register_actions(prepared: OCRWorker | None) -> None:
    import nekomaapetit.agent.action.daily_config
    from nekomaapetit.agent.action.glenn_food import register

    register(prepared)
    if prepared is None:
        _register_other_actions()


def _serve(socket_id: str, prepared: OCRWorker | None) -> None:
    from maa.agent.agent_server import AgentServer
    from maa.tasker import Tasker
    from nekomaapetit.agent.log_rotation import configure_agent_log_rotation

    register_actions(prepared)
    agent_log_dir = data_dir / "debug" / "agent"
    agent_log_dir.mkdir(parents=True, exist_ok=True)
    Tasker.set_log_dir(str(agent_log_dir))
    configure_agent_log_rotation(agent_log_dir, Tasker.set_log_dir)
    if not AgentServer.start_up(socket_id):
        raise RuntimeError("AgentServer failed to start")
    if os.environ.get("NEKOMAAPETIT_NOTIFY_READY") == "1":
        print("NEKOMAAPETIT_AGENT_READY", flush=True)
    AgentServer.join()
    AgentServer.shut_down()


if __name__ == "__main__":
    main()
