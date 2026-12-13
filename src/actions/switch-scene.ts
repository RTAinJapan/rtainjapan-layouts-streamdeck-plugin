import streamDeck, {
	action,
	type KeyAction,
	type KeyDownEvent,
} from "@elgato/streamdeck";
import {RenderingAction} from "./base";
import {SCENE_LABELS, sceneKeyImage} from "../lib/key-state";
import {nodecg} from "../nodecg/client";
import type {SceneTarget} from "../nodecg/replicants";
import type {SceneSwitchSettings} from "../settings";

const isTarget = (value: unknown): value is SceneTarget =>
	typeof value === "string" && Object.hasOwn(SCENE_LABELS, value);

const targetOf = (settings: SceneSwitchSettings): SceneTarget =>
	isTarget(settings.target) ? settings.target : "setup";

/**
 * Switches the OBS scene together with the WING faders (volume), the same as
 * a button of the dashboard's scene-switch panel. Sends `scene:switch` with
 * the configured target; the bundle's extension performs the whole sequence
 * and reports it through the `scene-switch` replicant, which drives the key
 * image.
 */
@action({UUID: "jp.rtainjapan.layouts.switch-scene"})
export class SwitchScene extends RenderingAction {
	protected async imageFor(action: KeyAction): Promise<string> {
		const settings = await action.getSettings<SceneSwitchSettings>();
		return sceneKeyImage(targetOf(settings));
	}

	override async onKeyDown(
		ev: KeyDownEvent<SceneSwitchSettings>,
	): Promise<void> {
		const target = targetOf(ev.payload.settings);
		try {
			await nodecg.dispatch("scene:switch", target);
		} catch (error) {
			streamDeck.logger.error(`scene:switch failed: ${String(error)}`);
			await ev.action.showAlert();
		}
	}
}
