import React, { useState, useEffect } from 'react';
import axios from 'axios';

function CustomerListPage() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3000/api/customers')
      .then(response => {
        setCustomers(response.data.data);
      })
      .catch(error => {
        console.error('Error fetching customers:', error);
      });
  }, []); // Runs once after component mounts

  return (
    <div>
      <h1>Customer List</h1>
      <ul>
        {customers.map(customer => (
          <li key={customer.id}>
            {customer.first_name} {customer.last_name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CustomerListPage;
