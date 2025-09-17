import { Container } from "react-bootstrap";

const ErrorComponent = () => {
    return (
            <div class="error-page">
                <div class="logo top-left"><img src="/images/logo.png" alt="" /><span>Padelo</span></div>
                <div id="container-inside">
                    <div id="circle-small"></div>
                    <div id="circle-medium"></div>
                    <div id="circle-large"></div>
                    <div id="circle-xlarge"></div>
                    <div id="circle-xxlarge"></div>
                </div>
                <div class="error-data">
                    <figure><img src="images/resources/error.png" alt="" /></figure>
                    <h1>Page Not Found</h1>
                    <a class="main-btn" href="/signin" title="">Go Back to Home</a>
                </div>
            </div>
    );
};

export default ErrorComponent;