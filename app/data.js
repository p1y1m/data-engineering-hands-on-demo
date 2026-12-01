export const ORDERS = Object.freeze([
  { orderId: 1001, customer: 'Northwind Bikes', category: 'Bikes', amount: 1240.00 },
  { orderId: 1002, customer: 'Alpine Sports', category: 'Accessories', amount: 185.50 },
  { orderId: 1003, customer: 'City Cycles', category: 'Bikes', amount: 890.00 },
  { orderId: 1004, customer: 'Northwind Bikes', category: 'Components', amount: 420.25 },
  { orderId: 1005, customer: 'Alpine Sports', category: 'Bikes', amount: 760.00 },
  { orderId: 1006, customer: 'City Cycles', category: 'Accessories', amount: 215.75 },
  { orderId: 1007, customer: 'Northwind Bikes', category: 'Accessories', amount: 99.50 },
  { orderId: 1008, customer: 'Alpine Sports', category: 'Components', amount: 310.00 },
]);

export const NOTEBOOK_SQL = `SELECT category, ROUND(SUM(amount), 2) AS total_sales
FROM training.orders
GROUP BY category
ORDER BY total_sales DESC;`;

export const TRANSFORM_SQL = `SELECT customer, COUNT(*) AS order_count,
       ROUND(SUM(amount), 2) AS total_sales
FROM training.orders
GROUP BY customer
ORDER BY total_sales DESC;`;

export function executeRecipe(recipe){
  if(recipe==='sales-by-category'){
    const totals=new Map();
    for(const order of ORDERS)totals.set(order.category,(totals.get(order.category)||0)+order.amount);
    return {title:'Sales by category',columns:['category','total_sales'],rows:[...totals].map(([category,total])=>[category,total.toFixed(2)]).sort((a,b)=>Number(b[1])-Number(a[1]))};
  }
  if(recipe==='sales-by-customer'){
    const totals=new Map();
    for(const order of ORDERS){const row=totals.get(order.customer)||{count:0,total:0};row.count++;row.total+=order.amount;totals.set(order.customer,row)}
    return {title:'Customer sales summary',columns:['customer','order_count','total_sales'],rows:[...totals].map(([customer,row])=>[customer,row.count,row.total.toFixed(2)]).sort((a,b)=>Number(b[2])-Number(a[2]))};
  }
  if(recipe==='copy-orders')return {title:'Copy activity output',metrics:{status:'Succeeded',rows_read:ORDERS.length,rows_written:ORDERS.length,source:'landing/orders.csv',destination:'curated/orders.parquet',duration_seconds:4}};
  throw new Error('Unsupported controlled recipe');
}
