
function Footer() {
    return (
        <footer className="bg-white border-t border-slate-200 px-6 py-5">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">

                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <p>
                        © {new Date().getFullYear()} EECMS. All rights reserved.
                    </p>
                </div>

                <p className="font-medium text-slate-500">
                    Employee Expense Claim Management System
                </p>

            </div>
        </footer>
    );
}

export default Footer;
