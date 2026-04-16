export async function register() {
  const proxyUrl =
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy;

  if (proxyUrl) {
    try {
      const { ProxyAgent, setGlobalDispatcher } = await import('undici');
      console.log(`[proxy] Using proxy: ${proxyUrl}`);
      const dispatcher = new ProxyAgent(proxyUrl);
      setGlobalDispatcher(dispatcher);
    } catch (e) {
      console.warn('[proxy] Failed to set up proxy:', e);
    }
  }
}
