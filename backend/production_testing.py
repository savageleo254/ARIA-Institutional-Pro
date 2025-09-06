import os
import asyncio
import logging
import time
import traceback
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import psutil
import requests
import websockets
import json
from dataclasses import dataclass

logger = logging.getLogger("aria.production_testing")

@dataclass
class TestResult:
    test_name: str
    status: str  # passed, failed, warning
    duration: float
    message: str
    details: Optional[Dict[str, Any]] = None
    timestamp: datetime = None
    
    def __post_init__(self):
        if self.timestamp is None:
            self.timestamp = datetime.now()

class ProductionTestSuite:
    def __init__(self):
        self.api_base_url = os.getenv('API_URL', 'http://localhost:8000')
        self.websocket_url = os.getenv('WEBSOCKET_URL', 'ws://localhost:8000/ws')
        self.test_results = []
        
        # Test thresholds
        self.thresholds = {
            'api_response_time': float(os.getenv('TEST_API_RESPONSE_THRESHOLD', '2.0')),
            'websocket_latency': float(os.getenv('TEST_WS_LATENCY_THRESHOLD', '0.5')),
            'memory_usage': float(os.getenv('TEST_MEMORY_THRESHOLD', '80.0')),
            'cpu_usage': float(os.getenv('TEST_CPU_THRESHOLD', '70.0')),
            'ai_model_accuracy': float(os.getenv('TEST_AI_ACCURACY_THRESHOLD', '75.0'))
        }
    
    async def run_all_tests(self) -> Dict[str, Any]:
        """Run complete production test suite"""
        logger.info("Starting production test suite...")
        
        test_suite_start = time.time()
        
        # System Health Tests
        await self._test_system_resources()
        await self._test_api_endpoints()
        await self._test_websocket_connectivity()
        
        # AI Model Tests
        await self._test_ai_model_calibration()
        await self._test_ensemble_recommendations()
        
        # Institutional Features Tests
        await self._test_institutional_risk_management()
        await self._test_compliance_validation()
        await self._test_circuit_breakers()
        
        # Runtime Error Detection
        await self._test_error_handling()
        await self._test_database_connectivity()
        
        # Performance Tests
        await self._test_load_performance()
        
        test_suite_duration = time.time() - test_suite_start
        
        # Generate test report
        return self._generate_test_report(test_suite_duration)
    
    async def _test_system_resources(self):
        """Test system resource utilization"""
        start_time = time.time()
        
        try:
            # CPU Usage
            cpu_percent = psutil.cpu_percent(interval=1)
            memory = psutil.virtual_memory()
            disk = psutil.disk_usage('/')
            
            details = {
                'cpu_usage': cpu_percent,
                'memory_usage': memory.percent,
                'memory_available': memory.available / (1024**3),  # GB
                'disk_usage': disk.percent,
                'disk_free': disk.free / (1024**3)  # GB
            }
            
            # Check thresholds
            issues = []
            if cpu_percent > self.thresholds['cpu_usage']:
                issues.append(f"High CPU usage: {cpu_percent:.1f}%")
            if memory.percent > self.thresholds['memory_usage']:
                issues.append(f"High memory usage: {memory.percent:.1f}%")
            
            status = "failed" if issues else "passed"
            message = "; ".join(issues) if issues else "System resources within normal limits"
            
            self.test_results.append(TestResult(
                test_name="System Resources",
                status=status,
                duration=time.time() - start_time,
                message=message,
                details=details
            ))
            
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="System Resources",
                status="failed",
                duration=time.time() - start_time,
                message=f"Error checking system resources: {str(e)}"
            ))
    
    async def _test_api_endpoints(self):
        """Test critical API endpoints"""
        start_time = time.time()
        
        critical_endpoints = [
            '/health',
            '/positions',
            '/orders',
            '/system-status',
            '/model-performance/lstm',
            '/ensemble-recommendation/XAUUSD',
            '/institutional/risk-monitoring',
            '/calibration-status'
        ]
        
        failed_endpoints = []
        slow_endpoints = []
        
        for endpoint in critical_endpoints:
            try:
                endpoint_start = time.time()
                response = requests.get(f"{self.api_base_url}{endpoint}", timeout=10)
                endpoint_duration = time.time() - endpoint_start
                
                if response.status_code != 200:
                    failed_endpoints.append(f"{endpoint} ({response.status_code})")
                elif endpoint_duration > self.thresholds['api_response_time']:
                    slow_endpoints.append(f"{endpoint} ({endpoint_duration:.2f}s)")
                    
            except Exception as e:
                failed_endpoints.append(f"{endpoint} (error: {str(e)})")
        
        # Determine status
        if failed_endpoints:
            status = "failed"
            message = f"Failed endpoints: {', '.join(failed_endpoints)}"
        elif slow_endpoints:
            status = "warning"
            message = f"Slow endpoints: {', '.join(slow_endpoints)}"
        else:
            status = "passed"
            message = "All API endpoints responding normally"
        
        self.test_results.append(TestResult(
            test_name="API Endpoints",
            status=status,
            duration=time.time() - start_time,
            message=message,
            details={
                'total_endpoints': len(critical_endpoints),
                'failed_endpoints': failed_endpoints,
                'slow_endpoints': slow_endpoints
            }
        ))
    
    async def _test_websocket_connectivity(self):
        """Test WebSocket connectivity and latency"""
        start_time = time.time()
        
        try:
            async with websockets.connect(self.websocket_url) as websocket:
                # Test message round trip
                test_message = {"type": "ping", "timestamp": time.time()}
                
                latency_start = time.time()
                await websocket.send(json.dumps(test_message))
                
                # Wait for response (with timeout)
                try:
                    response = await asyncio.wait_for(websocket.recv(), timeout=5.0)
                    latency = time.time() - latency_start
                    
                    status = "warning" if latency > self.thresholds['websocket_latency'] else "passed"
                    message = f"WebSocket latency: {latency:.3f}s"
                    
                    self.test_results.append(TestResult(
                        test_name="WebSocket Connectivity",
                        status=status,
                        duration=time.time() - start_time,
                        message=message,
                        details={'latency': latency, 'response': response}
                    ))
                    
                except asyncio.TimeoutError:
                    self.test_results.append(TestResult(
                        test_name="WebSocket Connectivity",
                        status="failed",
                        duration=time.time() - start_time,
                        message="WebSocket response timeout"
                    ))
                    
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="WebSocket Connectivity",
                status="failed",
                duration=time.time() - start_time,
                message=f"WebSocket connection failed: {str(e)}"
            ))
    
    async def _test_ai_model_calibration(self):
        """Test AI model calibration functionality"""
        start_time = time.time()
        
        try:
            # Test calibration status
            response = requests.get(f"{self.api_base_url}/calibration-status", timeout=10)
            
            if response.status_code == 200:
                calibration_data = response.json()
                
                # Test calibration trigger
                calib_response = requests.post(f"{self.api_base_url}/calibrate-models", timeout=30)
                
                if calib_response.status_code == 200:
                    calib_results = calib_response.json()
                    
                    # Check if models were calibrated
                    models_calibrated = calib_results.get('models_calibrated', [])
                    expected_models = ['lstm', 'ppo', 'cnn', 'bayesian']
                    
                    missing_models = set(expected_models) - set(models_calibrated)
                    
                    if missing_models:
                        status = "warning"
                        message = f"Some models not calibrated: {', '.join(missing_models)}"
                    else:
                        status = "passed"
                        message = "All AI models calibrated successfully"
                    
                    self.test_results.append(TestResult(
                        test_name="AI Model Calibration",
                        status=status,
                        duration=time.time() - start_time,
                        message=message,
                        details=calib_results
                    ))
                else:
                    self.test_results.append(TestResult(
                        test_name="AI Model Calibration",
                        status="failed",
                        duration=time.time() - start_time,
                        message=f"Calibration failed: {calib_response.status_code}"
                    ))
            else:
                self.test_results.append(TestResult(
                    test_name="AI Model Calibration",
                    status="failed",
                    duration=time.time() - start_time,
                    message=f"Calibration status check failed: {response.status_code}"
                ))
                
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="AI Model Calibration",
                status="failed",
                duration=time.time() - start_time,
                message=f"AI calibration test error: {str(e)}"
            ))
    
    async def _test_ensemble_recommendations(self):
        """Test ensemble AI recommendations"""
        start_time = time.time()
        
        try:
            response = requests.get(f"{self.api_base_url}/ensemble-recommendation/XAUUSD", timeout=15)
            
            if response.status_code == 200:
                recommendation = response.json()
                
                # Validate recommendation structure
                required_fields = ['symbol', 'ensemble_recommendation', 'individual_predictions', 'model_weights']
                missing_fields = [field for field in required_fields if field not in recommendation]
                
                if missing_fields:
                    status = "failed"
                    message = f"Missing fields in recommendation: {', '.join(missing_fields)}"
                else:
                    ensemble_conf = recommendation['ensemble_recommendation'].get('confidence', 0)
                    
                    if ensemble_conf < self.thresholds['ai_model_accuracy']:
                        status = "warning"
                        message = f"Low ensemble confidence: {ensemble_conf:.1f}%"
                    else:
                        status = "passed"
                        message = f"Ensemble recommendation generated (confidence: {ensemble_conf:.1f}%)"
                
                self.test_results.append(TestResult(
                    test_name="Ensemble Recommendations",
                    status=status,
                    duration=time.time() - start_time,
                    message=message,
                    details=recommendation
                ))
            else:
                self.test_results.append(TestResult(
                    test_name="Ensemble Recommendations",
                    status="failed",
                    duration=time.time() - start_time,
                    message=f"Ensemble recommendation failed: {response.status_code}"
                ))
                
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Ensemble Recommendations",
                status="failed",
                duration=time.time() - start_time,
                message=f"Ensemble test error: {str(e)}"
            ))
    
    async def _test_institutional_risk_management(self):
        """Test institutional risk management features"""
        start_time = time.time()
        
        try:
            # Test risk monitoring
            response = requests.get(f"{self.api_base_url}/institutional/risk-monitoring", timeout=10)
            
            if response.status_code == 200:
                risk_data = response.json()
                
                # Check for required risk metrics
                required_metrics = ['total_exposure', 'var_95', 'var_99', 'concentration_risk']
                missing_metrics = [metric for metric in required_metrics if metric not in risk_data]
                
                if missing_metrics:
                    status = "failed"
                    message = f"Missing risk metrics: {', '.join(missing_metrics)}"
                else:
                    # Check for alerts
                    alerts = risk_data.get('alerts', [])
                    critical_alerts = [a for a in alerts if a.get('severity') == 'critical']
                    
                    if critical_alerts:
                        status = "warning"
                        message = f"Critical risk alerts detected: {len(critical_alerts)}"
                    else:
                        status = "passed"
                        message = "Risk monitoring operational"
                
                self.test_results.append(TestResult(
                    test_name="Institutional Risk Management",
                    status=status,
                    duration=time.time() - start_time,
                    message=message,
                    details=risk_data
                ))
            else:
                self.test_results.append(TestResult(
                    test_name="Institutional Risk Management",
                    status="failed",
                    duration=time.time() - start_time,
                    message=f"Risk monitoring failed: {response.status_code}"
                ))
                
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Institutional Risk Management",
                status="failed",
                duration=time.time() - start_time,
                message=f"Risk management test error: {str(e)}"
            ))
    
    async def _test_compliance_validation(self):
        """Test trade compliance validation"""
        start_time = time.time()
        
        try:
            # Test trade validation with sample trade
            test_trade = {
                'symbol': 'XAUUSD',
                'volume': 100000,  # Large volume to test limits
                'side': 'buy',
                'price': 2000.0
            }
            
            response = requests.post(
                f"{self.api_base_url}/institutional/validate-trade",
                json=test_trade,
                timeout=10
            )
            
            if response.status_code == 200:
                validation = response.json()
                
                # Check validation structure
                required_fields = ['approved', 'violations', 'warnings', 'risk_score']
                missing_fields = [field for field in required_fields if field not in validation]
                
                if missing_fields:
                    status = "failed"
                    message = f"Missing validation fields: {', '.join(missing_fields)}"
                else:
                    risk_score = validation.get('risk_score', 0)
                    violations = validation.get('violations', [])
                    
                    if violations:
                        status = "passed"  # Violations expected for large trade
                        message = f"Compliance validation working (detected {len(violations)} violations)"
                    else:
                        status = "warning"
                        message = "No violations detected for large trade - check limits"
                
                self.test_results.append(TestResult(
                    test_name="Compliance Validation",
                    status=status,
                    duration=time.time() - start_time,
                    message=message,
                    details=validation
                ))
            else:
                self.test_results.append(TestResult(
                    test_name="Compliance Validation",
                    status="failed",
                    duration=time.time() - start_time,
                    message=f"Compliance validation failed: {response.status_code}"
                ))
                
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Compliance Validation",
                status="failed",
                duration=time.time() - start_time,
                message=f"Compliance test error: {str(e)}"
            ))
    
    async def _test_circuit_breakers(self):
        """Test circuit breaker functionality"""
        start_time = time.time()
        
        try:
            # Test circuit breaker trigger (dry run)
            test_reason = "Production test - high volatility simulation"
            
            response = requests.post(
                f"{self.api_base_url}/institutional/circuit-breaker",
                params={'reason': test_reason},
                timeout=10
            )
            
            if response.status_code == 200:
                breaker_result = response.json()
                
                if breaker_result.get('executed'):
                    status = "passed"
                    message = "Circuit breaker executed successfully"
                else:
                    status = "warning"
                    message = f"Circuit breaker not executed: {breaker_result.get('reason', 'unknown')}"
                
                self.test_results.append(TestResult(
                    test_name="Circuit Breakers",
                    status=status,
                    duration=time.time() - start_time,
                    message=message,
                    details=breaker_result
                ))
            else:
                self.test_results.append(TestResult(
                    test_name="Circuit Breakers",
                    status="failed",
                    duration=time.time() - start_time,
                    message=f"Circuit breaker test failed: {response.status_code}"
                ))
                
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Circuit Breakers",
                status="failed",
                duration=time.time() - start_time,
                message=f"Circuit breaker test error: {str(e)}"
            ))
    
    async def _test_error_handling(self):
        """Test error handling and recovery"""
        start_time = time.time()
        
        error_scenarios = []
        
        try:
            # Test invalid endpoint
            try:
                response = requests.get(f"{self.api_base_url}/invalid-endpoint", timeout=5)
                if response.status_code == 404:
                    error_scenarios.append("404 handling: OK")
                else:
                    error_scenarios.append(f"404 handling: Unexpected {response.status_code}")
            except Exception as e:
                error_scenarios.append(f"404 handling: Error {str(e)}")
            
            # Test malformed request
            try:
                response = requests.post(
                    f"{self.api_base_url}/institutional/validate-trade",
                    json={"invalid": "data"},
                    timeout=5
                )
                if response.status_code in [400, 422]:
                    error_scenarios.append("Malformed request handling: OK")
                else:
                    error_scenarios.append(f"Malformed request: Unexpected {response.status_code}")
            except Exception as e:
                error_scenarios.append(f"Malformed request: Error {str(e)}")
            
            # Determine overall status
            failed_scenarios = [s for s in error_scenarios if "Error" in s or "Unexpected" in s]
            
            if failed_scenarios:
                status = "warning"
                message = f"Some error handling issues: {'; '.join(failed_scenarios)}"
            else:
                status = "passed"
                message = "Error handling working correctly"
            
            self.test_results.append(TestResult(
                test_name="Error Handling",
                status=status,
                duration=time.time() - start_time,
                message=message,
                details={'scenarios': error_scenarios}
            ))
            
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Error Handling",
                status="failed",
                duration=time.time() - start_time,
                message=f"Error handling test failed: {str(e)}"
            ))
    
    async def _test_database_connectivity(self):
        """Test database connectivity and operations"""
        start_time = time.time()
        
        try:
            # Test database-dependent endpoints
            db_endpoints = ['/positions', '/orders', '/execution-metrics']
            
            db_issues = []
            for endpoint in db_endpoints:
                try:
                    response = requests.get(f"{self.api_base_url}{endpoint}", timeout=10)
                    if response.status_code != 200:
                        db_issues.append(f"{endpoint}: {response.status_code}")
                except Exception as e:
                    db_issues.append(f"{endpoint}: {str(e)}")
            
            if db_issues:
                status = "warning"
                message = f"Database connectivity issues: {'; '.join(db_issues)}"
            else:
                status = "passed"
                message = "Database connectivity operational"
            
            self.test_results.append(TestResult(
                test_name="Database Connectivity",
                status=status,
                duration=time.time() - start_time,
                message=message,
                details={'tested_endpoints': db_endpoints, 'issues': db_issues}
            ))
            
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Database Connectivity",
                status="failed",
                duration=time.time() - start_time,
                message=f"Database test error: {str(e)}"
            ))
    
    async def _test_load_performance(self):
        """Test system performance under load"""
        start_time = time.time()
        
        try:
            # Concurrent API requests
            concurrent_requests = 10
            request_tasks = []
            
            async def make_request():
                try:
                    response = requests.get(f"{self.api_base_url}/health", timeout=5)
                    return response.status_code == 200, response.elapsed.total_seconds()
                except Exception as e:
                    return False, 0
            
            # Execute concurrent requests
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=concurrent_requests) as executor:
                futures = [executor.submit(lambda: requests.get(f"{self.api_base_url}/health", timeout=5)) 
                          for _ in range(concurrent_requests)]
                
                results = []
                for future in concurrent.futures.as_completed(futures):
                    try:
                        response = future.result()
                        results.append((response.status_code == 200, response.elapsed.total_seconds()))
                    except Exception as e:
                        results.append((False, 0))
            
            # Analyze results
            successful_requests = sum(1 for success, _ in results if success)
            avg_response_time = sum(duration for _, duration in results) / len(results)
            
            success_rate = successful_requests / concurrent_requests * 100
            
            if success_rate < 90:
                status = "failed"
                message = f"Low success rate under load: {success_rate:.1f}%"
            elif avg_response_time > self.thresholds['api_response_time']:
                status = "warning"
                message = f"Slow response under load: {avg_response_time:.2f}s avg"
            else:
                status = "passed"
                message = f"Load performance acceptable: {success_rate:.1f}% success, {avg_response_time:.2f}s avg"
            
            self.test_results.append(TestResult(
                test_name="Load Performance",
                status=status,
                duration=time.time() - start_time,
                message=message,
                details={
                    'concurrent_requests': concurrent_requests,
                    'success_rate': success_rate,
                    'avg_response_time': avg_response_time
                }
            ))
            
        except Exception as e:
            self.test_results.append(TestResult(
                test_name="Load Performance",
                status="failed",
                duration=time.time() - start_time,
                message=f"Load test error: {str(e)}"
            ))
    
    def _generate_test_report(self, total_duration: float) -> Dict[str, Any]:
        """Generate comprehensive test report"""
        
        passed_tests = [r for r in self.test_results if r.status == "passed"]
        failed_tests = [r for r in self.test_results if r.status == "failed"]
        warning_tests = [r for r in self.test_results if r.status == "warning"]
        
        overall_status = "passed"
        if failed_tests:
            overall_status = "failed"
        elif warning_tests:
            overall_status = "warning"
        
        return {
            'test_suite': 'ARIA Production Readiness',
            'timestamp': datetime.now().isoformat(),
            'overall_status': overall_status,
            'total_duration': round(total_duration, 2),
            'summary': {
                'total_tests': len(self.test_results),
                'passed': len(passed_tests),
                'failed': len(failed_tests),
                'warnings': len(warning_tests),
                'success_rate': len(passed_tests) / len(self.test_results) * 100 if self.test_results else 0
            },
            'test_results': [
                {
                    'test_name': r.test_name,
                    'status': r.status,
                    'duration': round(r.duration, 3),
                    'message': r.message,
                    'timestamp': r.timestamp.isoformat(),
                    'details': r.details
                }
                for r in self.test_results
            ],
            'recommendations': self._generate_recommendations(failed_tests, warning_tests),
            'system_info': {
                'api_base_url': self.api_base_url,
                'websocket_url': self.websocket_url,
                'test_thresholds': self.thresholds
            }
        }
    
    def _generate_recommendations(self, failed_tests: List[TestResult], 
                                warning_tests: List[TestResult]) -> List[str]:
        """Generate recommendations based on test results"""
        recommendations = []
        
        if failed_tests:
            recommendations.append("CRITICAL: Address failed tests before production deployment")
            for test in failed_tests:
                recommendations.append(f"- Fix {test.test_name}: {test.message}")
        
        if warning_tests:
            recommendations.append("Review warning conditions for optimization opportunities")
            for test in warning_tests:
                recommendations.append(f"- Optimize {test.test_name}: {test.message}")
        
        if not failed_tests and not warning_tests:
            recommendations.append("✅ System ready for production deployment")
            recommendations.append("Consider setting up continuous monitoring")
            recommendations.append("Schedule regular calibration and testing")
        
        return recommendations

# Global test suite instance
production_test_suite = ProductionTestSuite()

async def run_production_tests() -> Dict[str, Any]:
    """Run complete production test suite"""
    return await production_test_suite.run_all_tests()

if __name__ == "__main__":
    async def main():
        results = await run_production_tests()
        print(json.dumps(results, indent=2))
    
    asyncio.run(main())
