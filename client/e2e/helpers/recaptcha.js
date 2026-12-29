export async function installRecaptchaStub(context) {
  await context.addInitScript(() => {
    let widgetCounter = 0;
    window.grecaptcha = {
      render(container, options) {
        widgetCounter += 1;
        const widgetId = widgetCounter;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Complete E2E reCAPTCHA";
        button.setAttribute("data-testid", "recaptcha-stub");
        button.className =
          "rounded-md border border-hairline bg-paper px-4 py-2 text-sm font-medium text-navy";
        button.addEventListener("click", () => {
          if (typeof options?.callback === "function") {
            options.callback(`e2e-captcha-token-${widgetId}-${Date.now()}`);
          }
        });
        container.appendChild(button);
        return widgetId;
      },
      reset() {},
      getResponse() {
        return "e2e-captcha-token";
      },
    };
  });
}

export async function completeRecaptcha(page) {
  const button = page.getByTestId("recaptcha-stub").first();
  await button.click();
}
