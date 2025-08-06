"use client"

import { useState, useRef, useEffect } from "react";
import { useRouter } from 'next/navigation';

export default function NavigationOperator() {
    const router = useRouter()
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleClick = () => {
        setDropdownOpen((open) => !open);
    };

    const handleLogout = () => {
        console.log('🚪 [NavigationOperator] Manual logout triggered')
        localStorage.clear()
        document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
        document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
        router.push('/login')
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setDropdownOpen(false);
            }
        }
        if (dropdownOpen) {
            document.addEventListener("mousedown", handleOutsideClick);
        }
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [dropdownOpen]);

    return (
        <div className="navbar bg-base-100 shadow-sm flex justify-between h-16 px-4 items-center relative">
            <div className="flex-none" ref={dropdownRef}>
                <button onClick={handleClick} className="btn btn-square btn-ghost">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block h-5 w-5 stroke-current">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                    </svg>
                </button>
                {dropdownOpen && (
                    <div className="absolute left-0 top-16 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                        <ul className="py-2">
                            <li>
                                <a href="/home" className="block px-4 py-2 hover:bg-green-500 hover:text-white text-gray-800">
                                    Dashboard
                                </a>
                            </li>
                            <li>
                                <a href="/home/devices" className="block px-4 py-2 hover:bg-green-500 hover:text-white text-gray-800">
                                    Registered Devices
                                </a>
                            </li>
                            <li>
                                <button 
                                    onClick={handleLogout}
                                    className="block w-full text-left px-4 py-2 hover:bg-red-600 hover:text-white text-red-600"
                                >
                                    Logout
                                </button>
                            </li>
                        </ul>
                    </div>
                )}
            </div>
            <div className="flex-1">
                <a className="btn btn-ghost text-xl pl-3">Operator Dashboard</a>
            </div>
            <div className="flex-none">
                <button className="btn btn-square btn-ghost">
                    <img src="/logo.png" alt="Settings" className="h-7 w-7" />
                </button>
            </div>
        </div>
    )
}