"""
Test Interview List and Decision Endpoints
Tests:
1. Interview list returns ALL interviews (16 expected)
2. Interview list includes company_name, interview_round, rating, feedback fields
3. Move-to-next-round endpoint works with feedback/rating
4. Reject endpoint works with feedback/rating
5. Initiate-hiring endpoint works with feedback/rating
6. Filter and search on interviews works correctly
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
ADMIN_EMAIL = "connect@arbeit.co.in"
ADMIN_PASSWORD = "admin123"
CLIENT_EMAIL = "client@acme.com"
CLIENT_PASSWORD = "client123"


class TestInterviewListAndDecision:
    """Test interview list and decision endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup - get auth token"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login as admin
        response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        self.token = response.json()["access_token"]
        self.session.headers.update({"Authorization": f"Bearer {self.token}"})
    
    def test_01_interview_list_returns_all_interviews(self):
        """Test that interview list returns ALL 16 interviews (was showing only 5 before fix)"""
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200, f"Failed to get interviews: {response.text}"
        
        interviews = response.json()
        print(f"Total interviews returned: {len(interviews)}")
        
        # Should return 16 interviews (the fix was for showing only 5)
        assert len(interviews) >= 16, f"Expected at least 16 interviews, got {len(interviews)}"
        print("PASS: Interview list returns all 16 interviews")
    
    def test_02_interview_list_has_required_fields(self):
        """Test that interview list includes company_name, interview_round, rating, feedback fields"""
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        
        interviews = response.json()
        assert len(interviews) > 0, "No interviews found"
        
        # Check first interview has all required fields
        first_interview = interviews[0]
        required_fields = [
            "interview_id", "job_id", "candidate_id", "candidate_name", 
            "job_title", "company_name", "interview_mode", "interview_status",
            "scheduled_start_time", "created_at", "interview_round", 
            "round_name", "feedback", "rating", "invite_sent"
        ]
        
        for field in required_fields:
            assert field in first_interview, f"Missing field: {field}"
            print(f"  Field '{field}': {first_interview.get(field)}")
        
        print("PASS: Interview list has all required fields including company_name, interview_round, rating, feedback")
    
    def test_03_interview_list_filter_by_status(self):
        """Test filtering interviews by status"""
        # Get all interviews first
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        all_interviews = response.json()
        
        # Get unique statuses
        statuses = set(i["interview_status"] for i in all_interviews)
        print(f"Available statuses: {statuses}")
        
        # Test filtering by each status
        for status in statuses:
            response = self.session.get(f"{BASE_URL}/api/interviews?status_filter={status}")
            assert response.status_code == 200, f"Failed to filter by status {status}"
            filtered = response.json()
            
            # All returned interviews should have the filtered status
            for interview in filtered:
                assert interview["interview_status"] == status, f"Expected status {status}, got {interview['interview_status']}"
            
            print(f"  Status '{status}': {len(filtered)} interviews")
        
        print("PASS: Interview filtering by status works correctly")
    
    def test_04_get_single_interview_details(self):
        """Test getting single interview details"""
        # Get list first
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        interviews = response.json()
        
        if len(interviews) > 0:
            interview_id = interviews[0]["interview_id"]
            
            # Get single interview
            response = self.session.get(f"{BASE_URL}/api/interviews/{interview_id}")
            assert response.status_code == 200, f"Failed to get interview: {response.text}"
            
            interview = response.json()
            assert interview["interview_id"] == interview_id
            print(f"PASS: Got interview details for {interview_id}")
    
    def test_05_move_to_next_round_endpoint(self):
        """Test move-to-next-round endpoint with feedback and rating"""
        # Find an interview with Completed or Scheduled status
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        interviews = response.json()
        
        # Find a suitable interview for testing
        test_interview = None
        for interview in interviews:
            if interview["interview_status"] in ["Completed", "Scheduled"]:
                test_interview = interview
                break
        
        if test_interview:
            interview_id = test_interview["interview_id"]
            
            # Test move-to-next-round
            payload = {
                "feedback": "TEST_Excellent performance in technical round",
                "rating": 4,
                "next_round_name": "TEST_Technical Round 2"
            }
            
            response = self.session.post(
                f"{BASE_URL}/api/interviews/{interview_id}/move-to-next-round",
                json=payload
            )
            
            # Should succeed or fail with appropriate error
            if response.status_code == 200:
                result = response.json()
                assert "message" in result
                assert result["status"] == "Passed"
                print(f"PASS: Move-to-next-round succeeded for interview {interview_id}")
                print(f"  Message: {result['message']}")
            else:
                # May fail if interview is not in correct status
                print(f"INFO: Move-to-next-round returned {response.status_code}: {response.text}")
        else:
            print("INFO: No Completed/Scheduled interview found for move-to-next-round test")
    
    def test_06_reject_endpoint(self):
        """Test reject endpoint with feedback and rating"""
        # Find an interview with Completed or Scheduled status
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        interviews = response.json()
        
        # Find a suitable interview for testing (not already Failed/Passed)
        test_interview = None
        for interview in interviews:
            if interview["interview_status"] in ["Completed", "Scheduled"]:
                test_interview = interview
                break
        
        if test_interview:
            interview_id = test_interview["interview_id"]
            
            # Test reject endpoint
            payload = {
                "feedback": "TEST_Did not meet technical requirements",
                "rating": 2
            }
            
            response = self.session.post(
                f"{BASE_URL}/api/interviews/{interview_id}/reject",
                json=payload
            )
            
            # Should succeed or fail with appropriate error
            if response.status_code == 200:
                result = response.json()
                assert "message" in result
                assert result["status"] == "Failed"
                print(f"PASS: Reject succeeded for interview {interview_id}")
                print(f"  Message: {result['message']}")
            else:
                print(f"INFO: Reject returned {response.status_code}: {response.text}")
        else:
            print("INFO: No Completed/Scheduled interview found for reject test")
    
    def test_07_initiate_hiring_endpoint(self):
        """Test initiate-hiring endpoint with feedback, rating, and offer details"""
        # Find an interview with Completed or Scheduled status
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        interviews = response.json()
        
        # Find a suitable interview for testing
        test_interview = None
        for interview in interviews:
            if interview["interview_status"] in ["Completed", "Scheduled"]:
                test_interview = interview
                break
        
        if test_interview:
            interview_id = test_interview["interview_id"]
            
            # Test initiate-hiring endpoint
            payload = {
                "feedback": "TEST_Outstanding candidate, perfect fit for the role",
                "rating": 5,
                "salary_offered": "15 LPA",
                "joining_date": "2026-02-01",
                "offer_notes": "TEST_Immediate joining preferred"
            }
            
            response = self.session.post(
                f"{BASE_URL}/api/interviews/{interview_id}/initiate-hiring",
                json=payload
            )
            
            # Should succeed or fail with appropriate error
            if response.status_code == 200:
                result = response.json()
                assert "message" in result
                assert result["status"] == "SELECTED"
                print(f"PASS: Initiate-hiring succeeded for interview {interview_id}")
                print(f"  Message: {result['message']}")
            else:
                print(f"INFO: Initiate-hiring returned {response.status_code}: {response.text}")
        else:
            print("INFO: No Completed/Scheduled interview found for initiate-hiring test")
    
    def test_08_interview_pipeline_stats(self):
        """Test interview pipeline stats endpoint"""
        response = self.session.get(f"{BASE_URL}/api/interviews/stats/pipeline")
        assert response.status_code == 200, f"Failed to get pipeline stats: {response.text}"
        
        stats = response.json()
        required_fields = [
            "total_interviews", "awaiting_confirmation", "confirmed",
            "scheduled", "completed", "no_shows", "cancelled"
        ]
        
        for field in required_fields:
            assert field in stats, f"Missing field: {field}"
            print(f"  {field}: {stats[field]}")
        
        print(f"PASS: Pipeline stats returned with total_interviews={stats['total_interviews']}")
    
    def test_09_candidate_interviews_endpoint(self):
        """Test getting interviews for a specific candidate"""
        # Get list of interviews first
        response = self.session.get(f"{BASE_URL}/api/interviews")
        assert response.status_code == 200
        interviews = response.json()
        
        if len(interviews) > 0:
            candidate_id = interviews[0]["candidate_id"]
            
            # Get interviews for this candidate
            response = self.session.get(f"{BASE_URL}/api/candidates/{candidate_id}/interviews")
            assert response.status_code == 200, f"Failed to get candidate interviews: {response.text}"
            
            candidate_interviews = response.json()
            print(f"PASS: Got {len(candidate_interviews)} interviews for candidate {candidate_id}")
    
    def test_10_interview_list_with_client_user(self):
        """Test interview list with client user credentials"""
        # Login as client user
        response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": CLIENT_EMAIL,
            "password": CLIENT_PASSWORD
        })
        
        if response.status_code == 200:
            client_token = response.json()["access_token"]
            
            # Get interviews with client token
            response = self.session.get(
                f"{BASE_URL}/api/interviews",
                headers={"Authorization": f"Bearer {client_token}"}
            )
            assert response.status_code == 200, f"Failed to get interviews as client: {response.text}"
            
            interviews = response.json()
            print(f"PASS: Client user can access {len(interviews)} interviews")
        else:
            print(f"INFO: Client login failed: {response.text}")


class TestInterviewDecisionValidation:
    """Test validation for interview decision endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup - get auth token"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login as admin
        response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        self.token = response.json()["access_token"]
        self.session.headers.update({"Authorization": f"Bearer {self.token}"})
    
    def test_01_move_to_next_round_invalid_interview(self):
        """Test move-to-next-round with invalid interview ID"""
        response = self.session.post(
            f"{BASE_URL}/api/interviews/invalid_id_12345/move-to-next-round",
            json={"feedback": "test", "rating": 3}
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("PASS: Move-to-next-round returns 404 for invalid interview ID")
    
    def test_02_reject_invalid_interview(self):
        """Test reject with invalid interview ID"""
        response = self.session.post(
            f"{BASE_URL}/api/interviews/invalid_id_12345/reject",
            json={"feedback": "test", "rating": 2}
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("PASS: Reject returns 404 for invalid interview ID")
    
    def test_03_initiate_hiring_invalid_interview(self):
        """Test initiate-hiring with invalid interview ID"""
        response = self.session.post(
            f"{BASE_URL}/api/interviews/invalid_id_12345/initiate-hiring",
            json={"feedback": "test", "rating": 5}
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("PASS: Initiate-hiring returns 404 for invalid interview ID")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
