const business = {
  name: "O'Brien", addressLine1: '123 Industrial Drive',
  city: 'Dallas', state: 'TX', zip: '07501'
};

async function assignment(request) {
  const operator = await request('/operators', { firstName: 'Zak', lastName: 'Millar' });
  const company = await request('/businesses', business);
  return {
    operatorId: operator.id, businessId: company.id, title: 'Packing', pay: 105.50,
    startTime: '2024-02-29 08:00:00', endTime: '2024-02-29 12:00:00'
  };
}

module.exports = { business, assignment };
