import React, { useEffect, useState } from 'react';

/**
 * antd
 */
import { Card, Typography, Button, Space } from 'antd';
import { CopyOutlined, CloseOutlined } from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

const OverlayPage: React.FC = () => {
    const [data, setData] = useState<{ title: string; body: Array<{ text: string; type?: 'source' | 'translated' | 'error' }> } | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        /**
         * Listen for overlay display event from Main Process
         */
        window.electronAPI.overlay.onDisplay((newData) => { setData(newData) });
    }, []);

    const handleCopy = async () => {
        const text = data?.body.filter(item => item.type === 'translated').map(item => item.text).join('\n');
        if (!text) return;
        await window.electronAPI.clipboard.copy(text);
        setCopied(true);
        setTimeout(() => {
            setCopied(false);
        }, 2000);
    };

    const handleClose = () => {
        window.electronAPI.overlay.onHide();
    };

    if (!data?.body?.length) return null;
    const isError = Array.isArray(data.body) && data.body.some(b => b.type === 'error');

    return (
        <React.Fragment>
            <div style={{ padding: '16px', pointerEvents: 'auto', }}>
                <Card style={{ background: 'rgba(20, 20, 20, 0.9)', border: '1px solid #444', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }} styles={{ body: { padding: '20px' } }}            >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <Title level={4} style={{ color: isError ? '#ff4d4f' : '#1890ff', margin: 0 }}>
                            {isError ? 'Error' : 'Result'}: {data.title}
                        </Title>
                        <Button type="text" icon={<CloseOutlined />} onClick={handleClose} style={{ color: '#fff' }} />
                    </div>

                    {data.body.map((item, idx) => (
                        <div key={idx} style={{ marginBottom: item.type === 'source' ? 8 : 0 }}>
                            {item.type === 'source' && (<div style={{ color: '#888', fontSize: '12px', marginBottom: 4 }}>Source:</div>)}
                            {item.type === 'translated' && (<div style={{ color: '#1890ff', fontSize: '12px', marginBottom: 4 }}>Translated:</div>)}
                            <Paragraph style={{
                                color: item.type === 'error' ? '#ff4d4f' : item.type === 'source' ? '#ccc' : '#fff',
                                fontSize: item.type === 'error' ? '14px' : '16px', textOverflow: 'ellipsis',
                                lineHeight: '1.6', maxHeight: '5em', overflowY: 'auto', whiteSpace: 'pre-wrap',
                                display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',
                            }}>
                                {item.text}
                            </Paragraph>
                        </div>
                    ))}

                    {!isError && (
                        <Space style={{ marginTop: 16 }}>
                            <Button type="primary" icon={<CopyOutlined />} onClick={handleCopy}>Copy</Button>
                            {copied && <Text style={{ marginLeft: 8, color: '#fff', fontSize: 12 }}>Copy result to clipboard!</Text>}
                        </Space>
                    )}
                </Card>
            </div>
        </React.Fragment>
    );
};

export default OverlayPage;