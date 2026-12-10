export function MaskTitle({
  children, accent, as: Heading = 'h2', id,
}: {
  children: string;
  accent?: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
}) {
  return (
    <Heading className="mask-title" id={id}>
      <span className="mask-title-line"><span>{children}</span></span>
      {accent && <>{' '}<span className="mask-title-line"><em>{accent}</em></span></>}
    </Heading>
  );
}
