import { ThemeSwitcher } from '@/shared/ui/theme-switcher';
import React from 'react'

export default function LoginPage() {
    return (
        <main>
            <nav className='flex justify-between items-center bg-[#f2f2f2] px-5 h-14'>
                <p>Studio shop</p>
                <div>
                    <li className='flex'>
                        <ol className='rounded-xl bg-[#CCCCCC] hover:bg-[#DEDEDE] px-3 py-2 cursor-pointer text-xs'>Shop</ol>
                        <ol className='rounded-xl hover:bg-[#DEDEDE] px-3 py-2 cursor-pointer text-xs'>New In</ol>
                        <ol className='rounded-xl hover:bg-[#DEDEDE] px-3 py-2 cursor-pointer text-xs'>Stories</ol>
                        <ol className='rounded-xl hover:bg-[#DEDEDE] px-3 py-2 cursor-pointer text-xs'>Help</ol>
                    </li>
                </div>

                <div className='flex items-center'>
                    <div className='mx-3'>
                        Search
                    </div>
                    <div className='mx-2'>
                        User
                    </div>
                    <div className='mx-2'>
                        Cart
                    </div>
                    <button className='my-1 ml-3 bg-black text-white p-2 rounded-xl text-xs cursor-pointer'>
                        Sign in
                    </button>
                </div>
            </nav>

            <div className='my-32'>
                <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minus, perspiciatis! Ea, voluptates nihil laudantium repellat neque doloremque vel obcaecati, dignissimos possimus dicta illo, nulla deleniti eaque deserunt quibusdam distinctio tempore.</p>
                <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minus, perspiciatis! Ea, voluptates nihil laudantium repellat neque doloremque vel obcaecati, dignissimos possimus dicta illo, nulla deleniti eaque deserunt quibusdam distinctio tempore.</p>
            </div>

            <nav className='flex justify-between items-center bg-[#212121] px-5 h-14 text-white'>
                <p>Studio shop</p>
                <div>
                    <li className='flex'>
                        <ol className='rounded-xl bg-[#343a36] hover:bg-[#565857] px-3 py-2 cursor-pointer text-xs'>Shop</ol>
                        <ol className='rounded-xl hover:bg-[#565857] px-3 py-2 cursor-pointer text-xs'>New In</ol>
                        <ol className='rounded-xl hover:bg-[#565857] px-3 py-2 cursor-pointer text-xs'>Stories</ol>
                        <ol className='rounded-xl hover:bg-[#565857] px-3 py-2 cursor-pointer text-xs'>Help</ol>
                    </li>
                </div>

                <div className='flex items-center'>
                    <div className='mx-3'>
                        Search
                    </div>
                    <div className='mx-2'>
                        User
                    </div>
                    <div className='mx-2'>
                        Cart
                    </div>
                    <button className='my-1 ml-3 bg-[#f2f2f2] text-black  p-2 rounded-xl text-xs cursor-pointer'>
                        Sign in
                    </button>
                </div>
            </nav>
            <div className='py-32 bg-[#2a2a2a] text-white'>
                <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. Quasi hic ipsum ut, laudantium cumque recusandae fuga at sint. Doloremque omnis nesciunt pariatur iusto, soluta praesentium tempora molestiae ducimus odit in.</p>
            </div>
            <div className='py-32 bg-[#212121] text-white'>
                <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. Quasi hic ipsum ut, laudantium cumque recusandae fuga at sint. Doloremque omnis nesciunt pariatur iusto, soluta praesentium tempora molestiae ducimus odit in.</p>
            </div>

            {/* NAVBAR */}
            <nav className="flex justify-between items-center bg-[#E8EEE5] px-5 h-14">

                <p className="font-semibold tracking-wide">
                    Studio shop
                </p>

                <div>
                    <li className="flex list-none">
                        <ol className="rounded-xl bg-[#C8D5C5] hover:bg-[#D5E0D2] px-3 py-2 cursor-pointer text-xs">
                            Shop
                        </ol>

                        <ol className="rounded-xl hover:bg-[#D5E0D2] px-3 py-2 cursor-pointer text-xs">
                            New In
                        </ol>

                        <ol className="rounded-xl hover:bg-[#D5E0D2] px-3 py-2 cursor-pointer text-xs">
                            Stories
                        </ol>

                        <ol className="rounded-xl hover:bg-[#D5E0D2] px-3 py-2 cursor-pointer text-xs">
                            Help
                        </ol>
                    </li>
                </div>

                <div className="flex items-center">
                    <div className="mx-3 cursor-pointer text-sm">
                        Search
                    </div>

                    <div className="mx-2 cursor-pointer text-sm">
                        User
                    </div>

                    <div className="mx-2 cursor-pointer text-sm">
                        Cart
                    </div>

                    <button className="my-1 ml-3 bg-[#39483B] hover:bg-[#536A55] text-white p-2 rounded-xl text-xs cursor-pointer">
                        Sign in
                    </button>
                </div>

            </nav>

            {/* FIRST SECTION */}
            <section className="py-32 px-10 bg-[#DCE6D9] text-[#39483B]">

                <h1 className="text-4xl font-semibold mb-5">
                    Find your own rhythm.
                </h1>

                <p className="max-w-xl text-sm leading-7 text-[#536454]">
                    A little collection of things that make everyday life
                    feel special. Discover pieces that inspire your daily routine.
                </p>

                <button className="mt-7 bg-[#536A55] hover:bg-[#39483B] text-white px-5 py-3 rounded-xl text-xs cursor-pointer">
                    Explore shop
                </button>

            </section>

            {/* SECOND SECTION */}
            <section className="py-32 px-10 bg-[#F1F4EF] text-[#39483B]">

                <h2 className="text-2xl font-semibold mb-5">
                    Curated for you
                </h2>

                <p className="max-w-xl text-sm leading-7 text-[#6C786C]">
                    Discover something lovely today. Thoughtfully selected
                    pieces for a slower and more intentional lifestyle.
                </p>

            </section>


            {/* NAVBAR */}
            <nav className="flex justify-between items-center bg-[#F4E8EB] px-5 h-14">
                <p className="font-semibold tracking-wide text-[#60434D]">
                    Studio shop
                </p>

                <div>
                    <li className="flex list-none">
                        <ol className="rounded-xl bg-[#E4CBD3] hover:bg-[#EBD9DF] px-3 py-2 cursor-pointer text-xs text-[#60434D]">
                            Shop
                        </ol>
                        <ol className="rounded-xl hover:bg-[#EBD9DF] px-3 py-2 cursor-pointer text-xs text-[#60434D]">
                            New In
                        </ol>
                        <ol className="rounded-xl hover:bg-[#EBD9DF] px-3 py-2 cursor-pointer text-xs text-[#60434D]">
                            Stories
                        </ol>
                        <ol className="rounded-xl hover:bg-[#EBD9DF] px-3 py-2 cursor-pointer text-xs text-[#60434D]">
                            Help
                        </ol>
                    </li>
                </div>

                <div className="flex items-center text-[#60434D]">
                    <div className="mx-3 cursor-pointer text-sm">Search</div>
                    <div className="mx-2 cursor-pointer text-sm">User</div>
                    <div className="mx-2 cursor-pointer text-sm">Cart</div>

                    <button className="my-1 ml-3 bg-[#60434D] hover:bg-[#8A737C] text-white p-2 rounded-xl text-xs cursor-pointer">
                        Sign in
                    </button>
                </div>
            </nav>

            {/* FIRST SECTION */}
            <section className="py-32 px-10 bg-[#EBD9DF] text-[#60434D]">
                <h1 className="text-4xl font-semibold mb-5">
                    Find your own rhythm.
                </h1>

                <p className="max-w-xl text-sm leading-7 text-[#8A737C]">
                    A little collection of things that make everyday life
                    feel special. Discover pieces that inspire your daily routine.
                </p>

                <button className="mt-7 bg-[#60434D] hover:bg-[#8A737C] text-white px-5 py-3 rounded-xl text-xs cursor-pointer">
                    Explore shop
                </button>
            </section>

            {/* SECOND SECTION */}
            <section className="py-32 px-10 bg-[#F8F1F3] text-[#60434D]">
                <h2 className="text-2xl font-semibold mb-5">
                    Curated for you
                </h2>

                <p className="max-w-xl text-sm leading-7 text-[#8A737C]">
                    Discover something lovely today. Thoughtfully selected
                    pieces for a slower and more intentional lifestyle.
                </p>
            </section>

            {/* NAVBAR */}
            <nav className="flex justify-between items-center bg-[#ECEAF3] px-5 h-14">
                <p className="font-semibold tracking-wide text-[#464256]">
                    Studio shop
                </p>

                <div>
                    <li className="flex list-none">
                        <ol className="rounded-xl bg-[#D3CEE2] hover:bg-[#E0DCEA] px-3 py-2 cursor-pointer text-xs text-[#464256]">
                            Shop
                        </ol>
                        <ol className="rounded-xl hover:bg-[#E0DCEA] px-3 py-2 cursor-pointer text-xs text-[#464256]">
                            New In
                        </ol>
                        <ol className="rounded-xl hover:bg-[#E0DCEA] px-3 py-2 cursor-pointer text-xs text-[#464256]">
                            Stories
                        </ol>
                        <ol className="rounded-xl hover:bg-[#E0DCEA] px-3 py-2 cursor-pointer text-xs text-[#464256]">
                            Help
                        </ol>
                    </li>
                </div>

                <div className="flex items-center text-[#464256]">
                    <div className="mx-3 cursor-pointer text-sm">Search</div>
                    <div className="mx-2 cursor-pointer text-sm">User</div>
                    <div className="mx-2 cursor-pointer text-sm">Cart</div>

                    <button className="my-1 ml-3 bg-[#464256] hover:bg-[#777286] text-white p-2 rounded-xl text-xs cursor-pointer">
                        Sign in
                    </button>
                </div>
            </nav>

            {/* FIRST SECTION */}
            <section className="py-32 px-10 bg-[#E0DCEA] text-[#464256]">
                <h1 className="text-4xl font-semibold mb-5">
                    Find your own rhythm.
                </h1>

                <p className="max-w-xl text-sm leading-7 text-[#777286]">
                    A little collection of things that make everyday life
                    feel special. Discover pieces that inspire your daily routine.
                </p>

                <button className="mt-7 bg-[#464256] hover:bg-[#777286] text-white px-5 py-3 rounded-xl text-xs cursor-pointer">
                    Explore shop
                </button>
            </section>

            {/* SECOND SECTION */}
            <section className="py-32 px-10 bg-[#F3F1F7] text-[#464256]">
                <h2 className="text-2xl font-semibold mb-5">
                    Curated for you
                </h2>

                <p className="max-w-xl text-sm leading-7 text-[#777286]">
                    Discover something lovely today. Thoughtfully selected
                    pieces for a slower and more intentional lifestyle.
                </p>
            </section>

            <ThemeSwitcher />
        </main>
    );
}