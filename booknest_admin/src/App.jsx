import { Navigate, Route, Routes } from "react-router-dom";
import Products from "./pages/Products";
import ProductForm from "./pages/ProductForm";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<div>home</div>} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/new" element={<ProductForm />} />
      <Route path="/products/:id/edit" element={<ProductForm />} />
    </Routes>
  );
}
