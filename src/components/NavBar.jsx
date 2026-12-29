import {NavLink, useLocation} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {Home, CalendarDays, Users, Wallet} from "lucide-react";
import {useAuth} from "../context/AuthContext";

const links = [
    {to: "/", key: "pages.dashboard", icon: Home},
    {to: "/timetable", key: "pages.timetable", icon: CalendarDays},
    {to: "/students", key: "pages.students", icon: Users, roles: ["admin", "teacher"]},
    {to: "/payments", key: "pages.payments", icon: Wallet, roles: ["admin"]}
];

function NavBar() {
    const {t} = useTranslation();
    const {profile} = useAuth();
    const {pathname} = useLocation();
    const visibleLinks = links.filter((link) => !link.roles || link.roles.includes(profile?.role));
    const isLessonPage = pathname.startsWith("/lessons");
    
    return (
        <nav className="fixed bottom-0 inset-x-0 flex justify-around border-t border-border bg-card
                    md:static md:flex-col md:justify-start md:w-60 md:min-h-screen md:border-t-0 md:border-e md:p-4 md:gap-2">
            {visibleLinks.map((link) => {
                const Icon = link.icon;
                const isTimetable = link.to === "/timetable";
                
                return (
                    <NavLink
                        key = {link.to}
                        to = {link.to}
                        end
                        className = {({ isActive }) =>
                            `flex flex-col items-center gap-1 p-2 text-xs md:flex-row md:gap-3 md:text-base md:px-4 md:rounded
                            ${isActive || (isTimetable && isLessonPage) ? "text-primary font-bold" : "text-muted"}`
                        }
                    >
                        <Icon size = {20} />
                        {t(link.key)}
                    </NavLink>
                );
            })}
        </nav>
    );
}

export default NavBar;