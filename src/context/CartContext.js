import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const CartContext = createContext();
const API_BASE_URL = "http://localhost:8082/api"; // Ensure this matches your Laravel API address

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]); 
    
    // 💡 FIX: Retrieve the token and create the required Authorization header value
    const rawToken = localStorage.getItem("token");
    const token = rawToken ? `Bearer ${rawToken}` : null; // Add Bearer prefix or null if no token

    // This function fetches the cart state from the backend
    const fetchCart = async () => {
        // Only fetch if authenticated
        if (!token) {
            setCartItems([]);
            return;
        }
        
        try {
            // ✅ Authorization header now uses the 'token' variable with the Bearer prefix
            const res = await axios.get(`${API_BASE_URL}/cart`, {
                headers: { Authorization: token }
            });
            
            // Map Laravel CartItem structure to the simplified frontend structure
            const formattedCart = res.data.map(item => ({
                id: item.product.id,       
                cart_item_id: item.id,      // Used for update/delete API calls
                name: item.product.name,
                price: parseFloat(item.product.price),
                image: item.product.image, 
                quantity: item.quantity
            }));
            
            setCartItems(formattedCart);
        } catch (err) {
            console.error("Error fetching cart:", err);
            // 💡 Better error handling: If 401, clear local storage/redirect to login
            if (err.response && err.response.status === 401) {
                console.warn("Token expired or invalid. Clearing cart state.");
                // Optionally: localStorage.removeItem("token");
            }
            setCartItems([]);
        }
    };

    // 1. Initial Load & Token Change
    // We use rawToken in the dependency array to react to changes in localStorage
    useEffect(() => {
        fetchCart();
    }, [rawToken]); // Use rawToken in dependency array

    // 2. The corrected addToCart function
    const addToCart = async (product) => {
        if (!token) {
            alert("Please log in to add items to your cart.");
            return;
        }

        try {
            // ✅ Authorization header uses the 'token' variable with the Bearer prefix
            await axios.post(`${API_BASE_URL}/cart/add`, 
                { product_id: product.id, quantity: 1 }, // Send required data to backend
                { headers: { Authorization: token } }
            );
            
            // Fetch the updated cart state from the server
            await fetchCart(); 
            alert("Item added to cart successfully!");
            
        } catch (err) {
            console.error("Add to cart failed:", err);
            alert("Failed to add item. Ensure you are logged in.");
        }
    };

    const removeFromCart = async (productId) => {
        const item = cartItems.find(i => i.id === productId);
        if (!item || !token) return;

        try {
            // ✅ Authorization header uses the 'token' variable with the Bearer prefix
            await axios.delete(`${API_BASE_URL}/cart/remove/${item.cart_item_id}`, {
                headers: { Authorization: token }
            });
            await fetchCart();
        } catch (err) {
            console.error("Remove failed:", err);
        }
    };

    const updateQuantity = async (productId, newQty) => {
        const item = cartItems.find(i => i.id === productId);
        if (!item || newQty < 1 || !token) return;

        try {
            // ✅ Authorization header uses the 'token' variable with the Bearer prefix
            await axios.put(`${API_BASE_URL}/cart/update/${item.cart_item_id}`, 
                { quantity: newQty },
                { headers: { Authorization: token } }
            );
            fetchCart();
        } catch (err) {
            console.error("Update failed:", err);
        }
    };

    return (
        <CartContext.Provider value={{ 
            cart: cartItems, 
            addToCart, 
            removeFromCart, 
            updateQuantity 
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext); 