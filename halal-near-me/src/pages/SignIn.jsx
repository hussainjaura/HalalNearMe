function SignIn() {
    return (
        <div>
            <form>
                <div className="container">
                    <label htmlFor="uname"><b>Username</b></label>
                    <input
                        type="text"
                        placeholder="Enter Username"
                        name="uname"
                        required
                    />

                    <label htmlFor="psw"><b>Password</b></label>
                    <input
                        type="password"
                        placeholder="Enter Password"
                        name="psw"
                        required
                    />

                    <button type="submit">Login</button>

                    <label>
                        <input
                            type="checkbox"
                            defaultChecked={true}
                            name="remember"
                        /> Remember me
                    </label>
                </div>

                <div className="container">
                    <button type="button">Cancel</button>
                    <span>Forgot <a href="#">password?</a></span>
                </div>
            </form>
        </div>
    )
}

export default SignIn;