import { previewDocument, previewFetch, previewHeaders, previewId, previewSession } from '@/lib/cms-preview';

export async function GET(_request: Request, context: { params: Promise<{ snapshot: string; id: string }> }) {
  const { snapshot, id } = await context.params;
  const headers = previewHeaders();
  const denied = () => new Response(null, { status: 404, headers });
  if (!previewId.test(id)) return denied();
  const token = await previewSession();
  if (!await previewDocument(snapshot, token)) return denied();
  const file = await previewFetch('media/' + id, token);
  const type = file?.headers.get('content-type');
  if (!file?.ok || !type || !/^image\/(?:avif|gif|jpeg|png|webp)$/i.test(type)) return denied();
  return new Response(file.body, { headers: { ...headers, 'Content-Type': type } });
}
