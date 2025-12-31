import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [mode, setMode] = useState<'password' | 'otp'>('password');
    const [identifier, setIdentifier] = useState(''); // Email or Mobile
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [devOtpHint, setDevOtpHint] = useState(''); // Demo only

    const [error, setError] = useState('');
    const { loginWithPassword, loginWithOtp, initiateOtp, isLoading, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user && !isLoading) {
            if (user.role === 'Principal') {
                navigate('/principal');
            } else if (user.role === 'Student' || user.role === 'Parent') {
                navigate('/student');
            } else {
                navigate('/');
            }
        }
    }, [user, isLoading, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            if (mode === 'password') {
                const user = await loginWithPassword(identifier, password);
                if (user?.role === 'Principal') {
                    navigate('/principal');
                } else if (user?.role === 'Student' || user?.role === 'Parent') {
                    navigate('/student');
                } else {
                    navigate('/');
                }
            } else {
                if (!otpSent) {
                    const receivedOtp = await initiateOtp(identifier);
                    setOtpSent(true);
                    setDevOtpHint(receivedOtp);
                    // In a real app, user checks SMS.
                } else {
                    const user = await loginWithOtp(identifier, otp);
                    if (user?.role === 'Principal') {
                        navigate('/principal');
                    } else {
                        navigate('/');
                    }
                }
            }
        } catch (err) {
            setError('Authentication failed. Please check credentials.');
        }
    };

    return (
        <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-gray-50">
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <h2 className="mt-10 text-center text-3xl font-extrabold tracking-tight text-gray-900">
                    Welcome Back
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Sign in to your SchoolSys account
                </p>
            </div>

            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white px-6 py-12 shadow sm:rounded-lg sm:px-12">

                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            onClick={() => { setMode('password'); setError(''); }}
                            className={`flex-1 py-4 text-sm font-medium text-center ${mode === 'password' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Password
                        </button>
                        <button
                            onClick={() => { setMode('otp'); setError(''); }}
                            className={`flex-1 py-4 text-sm font-medium text-center ${mode === 'otp' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Mobile OTP
                        </button>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>

                        {/* Identifier Field */}
                        <div>
                            <label htmlFor="identifier" className="block text-sm font-medium leading-6 text-gray-900">
                                {mode === 'password' ? 'Email or Mobile' : 'Mobile Number'}
                            </label>
                            <div className="mt-2">
                                <input
                                    id="identifier"
                                    type="text"
                                    required
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    placeholder={mode === 'password' ? "admin@school.com" : "555-1234"}
                                    disabled={mode === 'otp' && otpSent}
                                />
                            </div>
                        </div>

                        {/* Password Mode */}
                        {mode === 'password' && (
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium leading-6 text-gray-900">
                                    Password
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="password"
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    />
                                </div>
                            </div>
                        )}

                        {/* OTP Mode */}
                        {mode === 'otp' && otpSent && (
                            <div>
                                <label htmlFor="otp" className="block text-sm font-medium leading-6 text-gray-900">
                                    Enter OTP
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="otp"
                                        type="text"
                                        required
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 text-center letter-spacing-widest text-lg"
                                        placeholder="123456"
                                    />
                                </div>
                                {devOtpHint && (
                                    <p className="text-xs text-green-600 mt-2">Dev Hint: Your OTP is {devOtpHint}</p>
                                )}
                            </div>
                        )}

                        {error && (
                            <div className="text-red-600 text-sm bg-red-50 p-2 rounded">{error}</div>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isLoading ? 'Processing...' : (
                                    mode === 'password' ? 'Sign in with Password' :
                                        (otpSent ? 'Verify & Sign In' : 'Send OTP')
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="bg-white px-2 text-gray-500">Or continue with</span>
                            </div>
                        </div>
                        <div className="mt-6 text-center text-sm text-gray-500 space-y-1">
                            <p>Use Password: <span className="font-mono">password</span></p>
                            <p>Test Student Mobile: <span className="font-mono">555-1234</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
