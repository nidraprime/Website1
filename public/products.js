/* fetch("/api/products")
  .then(res => res.json())
  .then(data => {
    const container = document.getElementById("products-container");

    const categories = {};

    data.forEach(p => {
      if (!categories[p.category]) categories[p.category] = [];
      categories[p.category].push(p);
    });

    for (let cat in categories) {
      const section = document.createElement("div");
      section.innerHTML = `<h2 class="category-title">${cat}</h2><div class="product-grid"></div>`;

      const grid = section.querySelector(".product-grid");

      categories[cat].forEach(p => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
          <img src="${p.image}">
          <h3>${p.modelname}</h3>
          <p>${p.overview}</p>
          <p><b>Thickness:</b> ${p.thickness}"</p>
          <p><b>Price:</b> ₹${p.price}</p>
        `;

        grid.appendChild(card);
      });

      container.appendChild(section);
    }
  });
 */
fetch("/api/products")
  .then(res => res.json())
  .then(products => {
    const container = document.getElementById("products-container");

    products.forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";

      card.innerHTML = `
        <img src="${p.image}" alt="${p.modelname}">
        <h3>${p.modelname}</h3>
        <p>${p.overview}</p>
        <p><b>₹${p.price}</b></p>
        <button class="view-btn">View Details</button>
      `;

      // click = open product detail page
      card.querySelector(".view-btn").addEventListener("click", () => {
        window.location.href = `/product.html?id=${p.id}`;
      });

      container.appendChild(card);
    });
  });
