fetch("/customer-purchases")
  .then(res => res.json())
  .then(data => {
    const table = document.getElementById("purchaseData");

    if (!data.length) {
      table.innerHTML = "<tr><td colspan='6'>No purchases found</td></tr>";
      return;
    }

    data.forEach(item => {
      const purchaseDate = new Date(item.purchase_date);
      const years = parseInt(item.warranty);
      const expiryDate = new Date(purchaseDate);
      expiryDate.setFullYear(expiryDate.getFullYear() + years);

      const today = new Date();
      const status = today < expiryDate ? "Active" : "Expired";

      const row = `
        <tr>
          <td>${item.product}</td>
          <td>₹${item.price}</td>
          <td>${item.purchase_date}</td>
          <td>${item.warranty}</td>
          <td>${status}</td>
          <td><button class="request-btn" onclick="requestService(${item.id})">Request</button></td>
        </tr>
      `;
      table.innerHTML += row;
    });
  });

function requestService(purchaseId) {
  fetch("/request-service", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purchaseId })
  }).then(() => alert("Service request sent"));
}
