import {useState, useEffect} from "react";
import {supabase} from "../lib/supabaseClient";
import {AuthContext} from "./AuthContext";

function AuthProvider({children}) {
    const [userId, setUserId] = useState(undefined);
    const [profile, setProfile] = useState(null);

    // Find who signed in
    useEffect(() => {
        const {data} = supabase.auth.onAuthStateChange((event, session) => {
            setUserId(session?.user.id ?? null);
        });
        return () => data.subscription.unsubscribe();
    }, []);

    // Get name & role
    useEffect(() => {
        if (!userId) return;

        async function loadProfile() {
            const {data} = await supabase
            .from("profiles")
            .select("id, full_name, role")
            .eq("id", userId)
            .single();
        setProfile(data ?? {id: userId, role: null});
        }
        loadProfile();
    }, [userId]);

    const loading = userId === undefined || (userId !== null && profile?.id !== userId);
    const value = {userId, profile: userId ? profile: null, loading};

    return <AuthContext.Provider value = {value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;