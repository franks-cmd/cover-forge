import { ProxyAgent, setGlobalDispatcher } from 'undici';

export function register() {
  const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;

  if (proxyUrl) {
    console.log(`[proxy] Using proxy: ${proxyUrl}`);
    const dispatcher = new ProxyAgent(proxyUrl);
    setGlobalDispatcher(dispatcher);
  }
}
