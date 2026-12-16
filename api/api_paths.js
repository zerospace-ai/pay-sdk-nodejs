const DevNetEndpoint = 'https://sandbox-api.privatex.io/sdk';

function resolveRequestPath(endpoint, apiPath) {
  const ep = String(endpoint || DevNetEndpoint).trim() || DevNetEndpoint;
  let basePath = ep;
  if (ep.includes('://')) {
    try {
      basePath = new URL(ep).pathname;
    } catch {
      basePath = ep;
    }
  }
  basePath = basePath.split('?')[0].split('#')[0].replace(/\/+$/, '');
  const rel = String(apiPath || '').split('?')[0].split('#')[0].replace(/^\/+/, '');
  if (!basePath) {
    return '/' + rel;
  }
  if (!basePath.startsWith('/')) {
    basePath = '/' + basePath;
  }
  return rel ? `${basePath}/${rel}` : basePath;
}

module.exports = {
  DevNetEndpoint,
  PathCreateUser: '/user/create',
  PathCreateWallet: '/wallet/create',
  PathUserWithdrawByOpenID: '/partner/UserWithdrawByOpenID',
  PathGetWalletAddresses: '/wallet/getWalletAddresses',
  PathNewOrder: '/api/v2/exchange/cashier/newOrder',
  PathWalletBalance: '/wallet/balance',
  resolveRequestPath,
};
