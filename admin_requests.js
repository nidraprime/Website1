fetch("/all-requests")
  .then(res => res.json())
  .then(data => {
    const table = document.getElementById("requestsData");

    data.forEach(r => {
      table.innerHTML += `
        <tr>
          <td>${r.customer_name}</td>
          <td>${r.product}</td>
          <td>${r.status}</td>
        </tr>
      `;
    });
  });
