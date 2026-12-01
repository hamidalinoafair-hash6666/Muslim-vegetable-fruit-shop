import serverless from 'serverless-http';
import app from '../../server.js';

const sls = serverless(app);

export const handler = async (event: any, context: any) => {
  if (context) {
    context.callbackWaitsForEmptyEventLoop = false;
  }

  // Normalize path when invoked via /.netlify/functions/api/* redirect so Express /api/* routes always match
  const rawPath: string = event?.path || '/';
  if (rawPath.startsWith('/.netlify/functions/api')) {
    const rest = rawPath.slice('/.netlify/functions/api'.length);
    const normalized = rest.startsWith('/api')
      ? rest
      : `/api${rest.startsWith('/') ? rest : rest ? `/${rest}` : ''}`;
    event = { ...event, path: normalized };
  }

  return sls(event, context);
};
