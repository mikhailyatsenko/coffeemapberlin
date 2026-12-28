/** The JSON for inside a <script>, where a `</script>` or `<!--` in a name would otherwise end or change it. */
export const toScriptJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
