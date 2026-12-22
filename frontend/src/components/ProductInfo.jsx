function ProductInfo() {
  const name = "Ordinateur portable"
  const price = 7500
  const quantity = 10

  return (
    <div className="product-card">
      <h3>Informations du produit</h3>
      <p><strong>Nom :</strong> {name}</p>
      <p><strong>Prix :</strong> {price} MAD</p>
      <p><strong>Quantité :</strong> {quantity}</p>
    </div>
  )
}

export default ProductInfo