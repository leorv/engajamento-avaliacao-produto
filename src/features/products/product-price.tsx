const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function ProductPrice({
  price,
  className,
  id,
}: {
  price: number | null;
  className: string;
  id?: string;
}) {
  if (typeof price !== "number") return null;

  return (
    <p className={className} id={id}>
      {priceFormatter.format(price)}
    </p>
  );
}
