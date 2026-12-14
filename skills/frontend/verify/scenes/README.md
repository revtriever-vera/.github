# A component on a disposable page

A component that already appears in the `/_dev/ui` gallery (dev only, `npm run dev`) is best checked there, inside the real app. A scene is for what the gallery does not hold: a state that is hard to reach in the app, a regression to replay, or the same component compared between two checkouts.

From the `vera-fe` checkout with its dependencies installed, run one scene at a time: `node .claude/skills/verify/scripts/scene.mjs <name>` builds `scenes/<name>.jsx` with that checkout's Vite, Tailwind and components in memory and prints a loopback URL. Open it in an isolated browser context. Reload to reset, restart after a code change, and stop the process and close the tab when done. For a comparison, run the same trusted script by absolute path from each checkout, with matching dependencies and viewport.

A new scene is a `.jsx` file here that mounts the component with fixtures in place of the API: the providers it reads (i18n, billing) and plain props. A component that fetches its own data belongs in `/_dev/ui` or in a spec with the MSW handlers of `test/`.

## Composer

`node .claude/skills/verify/scripts/scene.mjs composer`

The copilot composer of a Premium account, in pt-BR. `/?paused` shows the monthly AI quota used up; `/?en` switches to English. Each sent message appears in the list below the field, line breaks kept.

At `/`, type a first line, press Shift+Enter, type a second line and press Enter. Expect one message with both lines, the field empty and the focus still in it. Spaces alone must leave the send button disabled. At `/?paused`, the note shows the date the quota returns, the field is disabled and nothing sends. At 390px, check that nothing overflows sideways:

```js
() => ({
  sent: [...document.querySelectorAll('output li')].map(li => li.textContent),
  field: document.querySelector('textarea').value,
  focused: document.activeElement === document.querySelector('textarea'),
  overflow: document.documentElement.scrollWidth - innerWidth,
})
```

The scene checks the composer alone. Sending for real, the busy state while the answer streams and the attachment upload belong to the app with the local API.
