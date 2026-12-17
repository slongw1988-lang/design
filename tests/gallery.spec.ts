import { expect, test } from "@playwright/test";

/** 验证真实 DOM 卡片、分类联动与逐帧控制，不依赖预录媒体。 */
test("从项目栈打开 Map3D，调整参数和播放头后返回", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("video")).toHaveCount(0);
  await expect(page.getByLabel("展开 Kokonut UI")).toBeVisible();
  await page.getByRole("button", { name: "3D", exact: true }).click();
  await expect(page.getByLabel("展开 Matcaps")).toBeVisible();
  await page.getByLabel("选择 Map3D").click();
  await expect(page.getByRole("heading", { name: "Map3D" })).toBeVisible();
  await page.getByLabel("展开 Map3D").click();
  await page.getByLabel("时间线帧").fill("123");
  await expect(page.locator(".astra-frame")).toContainText("123 / 180");
  await expect(page.locator(".astra-cli")).toContainText("Tokyo at night");
  const map = page.locator(".astra-map i").first();
  const original = await map.getAttribute("style");
  for (const [name, value] of [["Height", "1"], ["Fog", "0.55"], ["Glow", "0.8"]]) {
    await page.getByLabel(name, { exact: true }).fill(value);
    await expect(page.getByLabel(name, { exact: true })).toHaveValue(value);
  }
  expect(await map.getAttribute("style")).not.toEqual(original);
  await page.getByLabel("播放预览").click();
  await expect(page.locator(".astra-frame")).toContainText("180 / 180");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("展开 Map3D")).toBeVisible();
  await expect(page.getByRole("link", { name: /Open/ })).toHaveAttribute("href", "https://github.com/cartesiancs/map3d");
});

/** 验证中文别名、无匹配、快捷键和设计工坊的双向入口。 */
test("搜索和原工坊路由", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("切换卡片栈和总览").click();
  await expect(page.locator(".astra-tiles > button")).toHaveCount(20);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.insertText("地图");
  await expect(page.locator(".astra-tiles > button")).toHaveCount(2);
  await page.getByRole("searchbox").fill("not-a-skill");
  await expect(page.getByLabel("打开预览")).toBeDisabled();
  await page.getByText("查看全部").click();
  await page.getByLabel("进入设计工坊").click();
  await page.getByTestId("prompt").fill("蓝色图案");
  await page.getByTestId("generate").click();
  await expect(page.getByTestId("status")).toContainText("已根据提示生成");
  await page.getByRole("link", { name: /Astra 6.3/ }).click();
  await expect(page.getByLabel("展开 Kokonut UI")).toBeVisible();
});

/** 以真实鼠标事件检查拖动翻卡，以及窄屏最后一行的可达性。 */
test("手机滑动、总览滚动和减少动效", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("展开 Kokonut UI").waitFor();
  await page.mouse.move(120, 300);
  await page.mouse.down();
  await page.mouse.move(45, 300);
  await page.mouse.up();
  await expect(page.getByLabel("展开 UI Components")).toBeVisible();
  await page.getByLabel("切换卡片栈和总览").click();
  await page.getByRole("button", { name: /StyleSeed/ }).click();
  await expect(page.getByLabel("播放预览")).toBeInViewport();
  await expect(page.locator(".astra-frame")).toContainText("180 / 180");
  await page.getByLabel("关闭预览").click();
  await expect(page.getByRole("button", { name: /StyleSeed/ })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

/** 以虚拟时钟重放参考片节奏，验证自动演示经过同一个可交互的预览页。 */
test("星芒演示打开地图并收束到 20 张卡片", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByLabel("播放交互演示").click();
  await page.clock.fastForward(3000);
  await expect(page.locator(".astra-skill")).toContainText("Map3D");
  await page.clock.fastForward(2500);
  await expect(page.getByLabel("Height", { exact: true })).toHaveValue("1");
  await page.clock.fastForward(9000);
  await expect(page.locator(".astra-tiles > button")).toHaveCount(20);
  await expect(page.locator(".astra-nav output")).toHaveText("40 / 40");
});

/** 在同一浏览器窗口连续缩放，核对首尾两组卡片、详情、网格和分轨是否完整可见。 */
test("宽屏卡位随可用尺寸重排，切回竖屏恢复原布局", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080], [2560, 1080], [3440, 1440]]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".astra")).toHaveAttribute("data-wide", "true");
    for (const title of ["Kokonut UI", "StyleSeed"]) {
      if (title === "StyleSeed") {
        await page.getByRole("button", { name: "Ship", exact: true }).click();
        await page.getByLabel("选择 StyleSeed").click();
      }
      await expect(page.getByLabel(`展开 ${title}`)).toBeInViewport();
      const cards = await page.locator(".astra-card[aria-hidden=false], .astra-info").evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().toJSON()),
      );
      expect(cards).toHaveLength(6);
      expect(cards[0].left).toBeGreaterThanOrEqual(0);
      for (const [i, card] of cards.entries()) {
        if (i) expect(card.left).toBeGreaterThan(cards[i - 1].right);
        expect(card.bottom).toBeLessThan(height * .9);
      }
      expect(cards[5].right).toBeLessThanOrEqual(width);
    }
    await page.getByLabel("切换卡片栈和总览").click();
    await expect(page.locator(".astra-tiles > button")).toHaveCount(20);
    await expect(page.locator(".astra-tiles > button").last()).toBeInViewport({ ratio: 1 });
    await page.getByRole("button", { name: /Map3D/ }).click();
    await page.getByLabel("时间线帧").fill("123");
    await expect(page.locator(".astra-movie")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".astra-nav")).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "UI", exact: true }).click();
  }
  await page.setViewportSize({ width: 720, height: 900 });
  await expect(page.locator(".astra")).toHaveAttribute("data-wide", "false");
  await expect(page.locator(".astra-card[data-active=true]")).toHaveCSS("width", "212px");
});
