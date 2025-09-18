'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useWebSocket } from '@/contexts/WebSocketContext';
import { liveSessionsAPI } from '@/lib/api';

interface LiveSession {
  id: string;
  title: string;
  status: 'scheduled' | 'live' | 'ended';
  storeId: string;
  streamKey?: string;
  hlsUrl?: string;
}

const BroadcastPage: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  
  const { user } = useAuth();
  const { socket, isConnected } = useWebSocket();
  
  const [session, setSession] = useState<LiveSession | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [streamUrl, setStreamUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  
  // 미디어 스트림 관련 상태
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());

  // 라이브 세션 정보 가져오기
  useEffect(() => {
    const fetchSession = async () => {
      try {
        setIsLoading(true);
        const response = await liveSessionsAPI.getById(sessionId);
        setSession(response.data);
        
        // 스트림 URL 설정 (실제 환경에서는 RTMP/HLS URL)
        setStreamUrl(`ws://localhost:3000/stream/${sessionId}`);
      } catch (error) {
        console.error('Failed to fetch session:', error);
        setError('라이브 세션을 불러올 수 없습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    if (sessionId) {
      fetchSession();
    }
  }, [sessionId]);

  // WebSocket 이벤트 리스너
  useEffect(() => {
    if (!socket || !isConnected || !sessionId) return;

    // 방송자로 라이브 세션에 참여
    socket.emit('join_live_session', { 
      sessionId, 
      role: 'broadcaster' 
    });

    // 시청자 수 업데이트
    socket.on('viewer_count', (data: { sessionId: string; count: number }) => {
      if (data.sessionId === sessionId) {
        setViewerCount(data.count);
      }
    });

    // WebRTC 시그널링
    socket.on('webrtc_offer', handleWebRTCOffer);
    socket.on('webrtc_answer', handleWebRTCAnswer);
    socket.on('webrtc_ice_candidate', handleICECandidate);
    socket.on('viewer_joined', handleViewerJoined);
    socket.on('viewer_left', handleViewerLeft);

    return () => {
      socket.off('viewer_count');
      socket.off('webrtc_offer');
      socket.off('webrtc_answer');
      socket.off('webrtc_ice_candidate');
      socket.off('viewer_joined');
      socket.off('viewer_left');
    };
  }, [socket, isConnected, sessionId]);

  // 카메라/마이크 접근
  const startMediaCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      setMediaStream(stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      return stream;
    } catch (error) {
      console.error('Failed to access media devices:', error);
      setError('카메라 또는 마이크에 접근할 수 없습니다. 권한을 확인해주세요.');
      throw error;
    }
  };

  // 방송 시작
  const startBroadcast = async () => {
    try {
      setError('');
      
      // 미디어 스트림 시작
      const stream = await startMediaCapture();
      
      // 세션 상태를 'live'로 변경
      await liveSessionsAPI.updateStatus(sessionId, 'live');
      
      // WebSocket으로 방송 시작 알림
      if (socket) {
        socket.emit('broadcast_started', { sessionId });
      }
      
      setIsStreaming(true);
      setSession(prev => prev ? { ...prev, status: 'live' } : null);
      
    } catch (error) {
      console.error('Failed to start broadcast:', error);
      setError('방송을 시작할 수 없습니다.');
    }
  };

  // 방송 종료
  const stopBroadcast = async () => {
    try {
      // 미디어 스트림 정지
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        setMediaStream(null);
      }

      // 모든 피어 연결 종료
      peerConnections.current.forEach(pc => pc.close());
      peerConnections.current.clear();

      // 세션 상태를 'ended'로 변경
      await liveSessionsAPI.updateStatus(sessionId, 'ended');
      
      // WebSocket으로 방송 종료 알림
      if (socket) {
        socket.emit('broadcast_ended', { sessionId });
      }
      
      setIsStreaming(false);
      setSession(prev => prev ? { ...prev, status: 'ended' } : null);
      
    } catch (error) {
      console.error('Failed to stop broadcast:', error);
      setError('방송을 종료할 수 없습니다.');
    }
  };

  // WebRTC 피어 연결 생성
  const createPeerConnection = (viewerId: string): RTCPeerConnection => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    // 미디어 스트림 추가
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => {
        pc.addTrack(track, mediaStream);
      });
    }

    // ICE candidate 처리
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('webrtc_ice_candidate', {
          sessionId,
          viewerId,
          candidate: event.candidate
        });
      }
    };

    peerConnections.current.set(viewerId, pc);
    return pc;
  };

  // WebRTC 시그널링 핸들러들
  const handleViewerJoined = async (data: { viewerId: string }) => {
    const pc = createPeerConnection(data.viewerId);
    
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      
      if (socket) {
        socket.emit('webrtc_offer', {
          sessionId,
          viewerId: data.viewerId,
          offer
        });
      }
    } catch (error) {
      console.error('Failed to create offer:', error);
    }
  };

  const handleWebRTCAnswer = async (data: { viewerId: string; answer: RTCSessionDescriptionInit }) => {
    const pc = peerConnections.current.get(data.viewerId);
    if (pc) {
      try {
        await pc.setRemoteDescription(data.answer);
      } catch (error) {
        console.error('Failed to set remote description:', error);
      }
    }
  };

  const handleWebRTCOffer = async (data: { sessionId: string; offer: RTCSessionDescriptionInit }) => {
    // 방송자는 offer를 받지 않음 (offer를 생성하는 쪽)
    console.log('Broadcaster received offer (unexpected):', data);
  };

  const handleICECandidate = async (data: { viewerId: string; candidate: RTCIceCandidateInit }) => {
    const pc = peerConnections.current.get(data.viewerId);
    if (pc && data.candidate) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch (error) {
        console.error('Failed to add ICE candidate:', error);
      }
    }
  };

  const handleViewerLeft = (data: { viewerId: string }) => {
    const pc = peerConnections.current.get(data.viewerId);
    if (pc) {
      pc.close();
      peerConnections.current.delete(data.viewerId);
      console.log(`Viewer ${data.viewerId} left, connection closed`);
    }
  };



  // 비디오/오디오 토글
  const toggleVideo = () => {
    if (mediaStream) {
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (mediaStream) {
      const audioTrack = mediaStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">로딩 중...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-red-600">라이브 세션을 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* 헤더 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{session.title}</h1>
              <p className="text-gray-600 mt-2">방송 송출 관리</p>
              <div className="flex items-center gap-4 mt-4">
                <span className="text-sm text-gray-500">
                  상태: {session.status === 'live' ? '라이브 중' : session.status === 'scheduled' ? '예정됨' : '종료됨'}
                </span>
                <span className="text-sm text-gray-500">시청자: {viewerCount}명</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isStreaming && (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-red-600 font-semibold">방송 중</span>
                </div>
              )}
              <button
                onClick={() => router.push('/merchant/live-sessions')}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
              >
                목록으로
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 방송 화면 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">방송 화면</h2>
              
              {/* 비디오 미리보기 */}
              <div className="relative bg-black rounded-lg mb-4 h-96">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover rounded-lg"
                />
                {!mediaStream && (
                  <div className="absolute inset-0 flex items-center justify-center text-white text-xl">
                    카메라 미리보기
                  </div>
                )}
              </div>

              {/* 방송 컨트롤 */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={toggleVideo}
                    disabled={!mediaStream}
                    className={`p-3 rounded-lg ${
                      isVideoEnabled 
                        ? 'bg-blue-500 text-white hover:bg-blue-600' 
                        : 'bg-red-500 text-white hover:bg-red-600'
                    } disabled:bg-gray-300`}
                  >
                    {isVideoEnabled ? '📹' : '📹❌'}
                  </button>
                  <button
                    onClick={toggleAudio}
                    disabled={!mediaStream}
                    className={`p-3 rounded-lg ${
                      isAudioEnabled 
                        ? 'bg-blue-500 text-white hover:bg-blue-600' 
                        : 'bg-red-500 text-white hover:bg-red-600'
                    } disabled:bg-gray-300`}
                  >
                    {isAudioEnabled ? '🎤' : '🎤❌'}
                  </button>
                </div>

                <div className="flex gap-2">
                  {!isStreaming ? (
                    <button
                      onClick={startBroadcast}
                      className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 font-semibold"
                    >
                      방송 시작
                    </button>
                  ) : (
                    <button
                      onClick={stopBroadcast}
                      className="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 font-semibold"
                    >
                      방송 종료
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 방송 정보 및 통계 */}
          <div className="space-y-6">
            {/* 실시간 통계 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">실시간 통계</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">현재 시청자</span>
                  <span className="font-semibold">{viewerCount}명</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">방송 상태</span>
                  <span className={`font-semibold ${
                    isStreaming ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {isStreaming ? '방송 중' : '대기 중'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">화질</span>
                  <span className="font-semibold">720p</span>
                </div>
              </div>
            </div>

            {/* 방송 설정 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">방송 설정</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    스트림 키
                  </label>
                  <input
                    type="text"
                    value={session.streamKey || 'auto-generated'}
                    readOnly
                    className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    스트림 URL
                  </label>
                  <input
                    type="text"
                    value={streamUrl}
                    readOnly
                    className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                  />
                </div>
              </div>
            </div>

            {/* 빠른 액션 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">빠른 액션</h3>
              <div className="space-y-2">
                <button className="w-full text-left p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100">
                  채팅 관리
                </button>
                <button className="w-full text-left p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100">
                  상품 추가
                </button>
                <button className="w-full text-left p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100">
                  주문 확인
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BroadcastPage;