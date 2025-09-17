import { Container, Row, Col } from 'react-bootstrap';
import '../css/Admin.css';
import AdminSideBar from '../Components/SideMenu';
import UserContent from './UserContent';

const UserManagement = () => {
    return (
        <Container fluid className="p-0">
            <Row className="g-0 min-vh-100">
                <Col lg={3} md={4} className="adminSideBar-col">
                    <div className="adminSideBar bg-white border-end shadow-sm">
                        <AdminSideBar />
                    </div>
                </Col>
                <Col lg={9} md={8} className="main-content">
                    <div className="content-wrapper bg-light min-vh-100 p-3">
                        <UserContent />
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default UserManagement;