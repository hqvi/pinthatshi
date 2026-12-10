# UI and phone layout

Use existing fonts and style-guide resources: Bungee headings, VT323 interface text, Newsreader reading/prompt text and Yellowtail script accents where established. Preserve the parchment/navy/red/gold hierarchy. Follow the component's existing font role rather than adding new families.

Phone gameplay is top -> prompt -> map -> answer/actions, filling usable viewport. Phones use flat projection with no globe choice. While input is focused, hide top/prompt and reserve a real map region above a compact input/action dock. Hint remains reachable; remove desktop mouse/keyboard guides. Test visualViewport changes and keyboard closure without leaving stale offsets. Avoid large bottom padding above the keyboard; use actual available height and safe areas once.

Name All camera must center accepted geometry inside usable map space, never behind the input. Test Caribbean scope cards across modes, narrow widths and short heights. On desktop test browser 150% zoom or equivalent CSS viewport; result badges cannot steal title width or clip actions.

Button states are local: navigation Back/Home/Mute/menu may invert light/dark without translation; raised buttons press down. Easy selected blue, Hard selected red. Do not apply global black/white states or cream hover. Hover can lift a card without recoloring it. Preserve focus accessibility without the old persistent red input outline.

See [context](../../../../docs/agent-context.md) for current layout constraints and [QA](../../../../docs/QA.md) for verification coverage.
