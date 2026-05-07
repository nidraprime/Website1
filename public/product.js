const params = new URLSearchParams(window.location.search);
const id = params.get("id");

fetch("/api/products")
  .then(res => res.json())
  .then(products => {
    const product = products.find(p => p.id == id);
    if (!product) return;

    document.getElementById("product-detail").innerHTML = `
      <div class="detail-card">
        <img src="${product.image}">
        <div class="detail-info">
          <h1>${product.modelname}</h1>
          <h3>₹${product.price}</h3>

          <p><b>Overview:</b> ${product.overview}</p>
          <p><b>Specification:</b> ${product.specification}</p>
          <p><b>Size:</b> ${product.size}</p>
          <p><b>Thickness:</b> ${product.thickness} inch</p>
          <p><b>Category:</b> ${product.category}</p>
        </div>
      </div>
    `;
  });
