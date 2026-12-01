// ==UserScript==
// @name               Unlock Huya High-Resolution Quality
// @name:zh-CN         解锁虎牙高分辨率画质
// @namespace          https://github.com/dziin/tampermonkey
// @version            0.1.0
// @author             dz89
// @description        Unlock Huya high-resolution video quality and automatically select the highest option.
// @description:zh-CN  解锁虎牙高分辨率画质并自动切换至最高清晰度。
// @license            MIT
// @icon               https://www.google.com/s2/favicons?sz=64&domain=huya.com
// @homepageURL        https://github.com/dziin/tampermonkey/tree/main/userscripts/huya-unlock-quality
// @supportURL         https://github.com/dziin/tampermonkey/issues
// @downloadURL        https://dziin.github.io/tampermonkey/huya-unlock-quality.user.js
// @updateURL          https://dziin.github.io/tampermonkey/huya-unlock-quality.meta.js
// @match              *://*.huya.com/*
// @grant              unsafeWindow
// @run-at             document-end
// @noframes
// ==/UserScript==

(function() {
	"use strict";
	var _unsafeWindow = (() => typeof unsafeWindow != "undefined" ? unsafeWindow : void 0)();
	const MAX_ATTEMPTS = 10;
	const RETRY_DELAY_MS = 1e3;
	function unlock() {
		const $ = (_unsafeWindow ?? window).$;
		if (typeof $ !== "function") return false;
		const $resolutionList = $(".player-videotype-list");
		const $best = $resolutionList.children().first();
		if ($best.length === 0) return false;
		$resolutionList.children(":has(> .bitrate-right-btn)").each(function() {
			const itemData = $(this).data("data");
			if (itemData) itemData.status = 0;
		});
		if (!$best.hasClass("on")) $best.click();
		return true;
	}
	function startDetection() {
		let attempts = 0;
		const onVisibilityChange = () => {
			if (document.hidden) return;
			document.removeEventListener("visibilitychange", onVisibilityChange);
			detect();
		};
		const detect = () => {
			if (unlock() || attempts >= MAX_ATTEMPTS) return;
			if (document.hidden) {
				document.addEventListener("visibilitychange", onVisibilityChange);
				return;
			}
			attempts += 1;
			window.setTimeout(detect, RETRY_DELAY_MS);
		};
		detect();
	}
	startDetection();
})();
