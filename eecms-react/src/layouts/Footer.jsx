function Footer() {
    return (
        <footer className="bg-white border-t border-slate-200 px-6 py-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-sm text-slate-500">
                <p>
                    © {new Date().getFullYear()} EECMS. All rights reserved.
                </p>

                <p>
                    Employee Expense Claim Management System
                </p>
            </div>
        </footer>
    );
}

export default Footer;