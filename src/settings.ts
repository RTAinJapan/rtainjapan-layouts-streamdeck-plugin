import type {NodeCgConfig} from "./nodecg/client";
import type {SceneTarget} from "./nodecg/replicants";

/** Plugin-wide connection settings, persisted as Stream Deck global settings. */
export type GlobalSettings = {
	url?: string;
	bundleName?: string;
	key?: string;
};

/** Settings for the runner-targeted actions (complete / forfeit / resume). */
export type RunnerSettings = {
	/** Runner slot, 0-3. */
	index?: number;
};

/** Settings for the scene-switch action. */
export type SceneSwitchSettings = {
	/** Switch target (`scene:switch` content). */
	target?: SceneTarget;
};

/** Settings for the generic message action. */
export type SendMessageSettings = {
	messageName?: string;
	/** JSON-encoded message content. */
	content?: string;
};

export const DEFAULT_URL = "http://localhost:9090";
export const DEFAULT_BUNDLE = "rtainjapan-layouts";

/** Resolves persisted global settings into a usable connection config. */
export function toNodeCgConfig(settings: GlobalSettings): NodeCgConfig {
	return {
		url: settings.url?.trim() || DEFAULT_URL,
		bundleName: settings.bundleName?.trim() || DEFAULT_BUNDLE,
		key: settings.key?.trim() || undefined,
	};
}
