import { createBrowserRouter } from "react-router-dom";

// Customer Layout
import CustomerLayout from "../customer/Layout/customerLayout/CustomerLayout";

// Customer Pages
import Home from "../customer/Pages/Home/Home";
import Cart from "../customer/Pages/Cart/Cart";
import Checkout from "../customer/Pages/Checkout/Checkout";
import Wishlist from "../customer/Pages/Wishlist/Wishlist";
import ProductDetails from "../customer/Pages/ProductDetails/ProductDetails";
import AddressBook from "../customer/Pages/AddressBook/AddressBook";
import MyOrders from "../customer/Pages/MyOrder/MyOrder";
import Login from "../customer/Pages/Login/Login";
import Register from "../customer/Pages/Register/Register";

// Admin Layout
import AdminLayout from "../admin/Layout/AdminLayout/AdminLayout";
import ProtectedAdminRoute from "../admin/ProtectedAdminRoute";

// Admin Pages
import Dashboard from "../admin/Pages/Dashboard/Dashboard";
import AddProduct from "../admin/Pages/AdminProduct/AddProduct/AddProduct";
import ManageProducts from "../admin/Pages/AdminProduct/ManageProducts/ManageProducts";
import EditProduct from "../admin/Pages/AdminProduct/EditProducts/EditProduct";
import ManageOrders from "../admin/Pages/ManageOrders/ManageOrders";
import ImportCategories from "../admin/Pages/AdminCategory/ImportCategories/ImportCategories";
import ManageCategory from "../admin/Pages/AdminCategory/ManageCategory/ManageCategory";
import EditCategory from "../admin/Pages/AdminCategory/EditCategory/EditCategory";
import AddCategory from "../admin/Pages/AdminCategory/AddCategort/AddCategory";
import OrderDetails from "../customer/Pages/OrderDetails/OrderDetails";
import AdminLogin from "../admin/Pages/AdminLogin/AdminLogin";
const AppRoutes = () => {
  return createBrowserRouter([
    // Admin Login
    {
      path: "/admin/login",
      element: <AdminLogin />,
    },

    // Admin Routes
    {
      path: "/admin",
      element: <ProtectedAdminRoute />,
      children: [
        {
          element: <AdminLayout />,
          children: [
            { index: true, element: <Dashboard /> },
            { path: "add-product", element: <AddProduct /> },
            { path: "products", element: <ManageProducts /> },
            { path: "orders", element: <ManageOrders /> },
            { path: "edit-product/:id", element: <EditProduct /> },
            { path: "categories", element: <ManageCategory /> },
            { path: "categories/import", element: <ImportCategories /> },
            { path: "categories/edit/:id", element: <EditCategory /> },
            { path: "categories/add", element: <AddCategory /> },
          ],
        },
      ],
    },

    // Customer Routes
    {
      path: "/",
      element: <CustomerLayout />,
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          path: "cart",
          element: <Cart />,
        },
        {
          path: "wishlist",
          element: <Wishlist />,
        },
        {
          path: "product/:id",
          element: <ProductDetails />,
        },
        {
          path: "/my-orders",
          element: <MyOrders />
        },
        {
          path: "/checkout",
          element: <Checkout />
        },
        {
          path: "/addresses",
          element: <AddressBook />
        },
        {
          path: "/order-details/:id",
          element: <OrderDetails />
        },
        {
          path: "login",
          element: <Login />,
        },
        {
          path: "register",
          element: <Register />,
        },
      ],
    },
  ]);
};

export default AppRoutes;
