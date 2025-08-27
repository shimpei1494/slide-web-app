import React from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '24px',
          maxWidth: '600px',
          maxHeight: '80vh',
          overflowY: 'auto',
          margin: '20px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: '#333' }}>使い方ガイド</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#666',
              padding: '0',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ lineHeight: '1.6', color: '#555' }}>
          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>📝 基本操作</h3>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li><strong>オブジェクトの追加</strong>: 左側のツールバーから図形・テキストを選択</li>
              <li><strong>オブジェクトの選択</strong>: オブジェクトをクリック（Shiftキーで複数選択可）</li>
              <li><strong>移動・リサイズ</strong>: 選択したオブジェクトをドラッグ、コーナーをドラッグでリサイズ</li>
              <li><strong>削除</strong>: オブジェクトを選択してDeleteキー</li>
            </ul>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>✏️ テキスト編集</h3>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li><strong>テキスト作成</strong>: 左側の「T」ボタンでテキストボックスを作成</li>
              <li><strong>インライン編集</strong>: テキストをダブルクリックで直接編集開始</li>
              <li><strong>改行</strong>: 編集中にEnterキーで改行</li>
              <li><strong>編集確定</strong>: Ctrl+Enter または他の場所をクリック</li>
              <li><strong>編集キャンセル</strong>: Escapeキー</li>
              <li><strong>フォント設定</strong>: ダブルクリック時に表示される設定パネルで変更</li>
            </ul>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>🎨 図形編集</h3>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li><strong>図形作成</strong>: 左側のツールバーから図形を選択</li>
              <li><strong>色・線の設定</strong>: 図形をダブルクリックで設定パネルを表示</li>
              <li><strong>即時反映</strong>: 色や線幅の変更は即座に反映</li>
              <li><strong>角丸設定</strong>: 四角形のみ角丸半径を調整可能</li>
            </ul>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>📋 コピー・ペースト</h3>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li><strong>コピー</strong>: オブジェクトを選択してCtrl+C（Mac: Cmd+C）</li>
              <li><strong>ペースト</strong>: Ctrl+V（Mac: Cmd+V）で同じ位置に複製</li>
              <li><strong>複数選択対応</strong>: 複数選択したオブジェクトをまとめてコピー・ペースト可能</li>
            </ul>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>🔄 レイヤー操作</h3>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li><strong>重なり順の変更</strong>: 設定パネルの「レイヤー」セクションで操作</li>
              <li><strong>最前面・最背面</strong>: 他のすべての要素より前・後ろに移動</li>
              <li><strong>前面・背面</strong>: 隣接する要素と位置を入れ替え</li>
            </ul>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>🔧 便利な機能</h3>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li><strong>スナップガイド</strong>: オブジェクト移動時に自動的に整列ガイドを表示</li>
              <li><strong>テキスト自動拡張</strong>: 改行時にテキストボックスが自動で高さ調整</li>
              <li><strong>設定の記憶</strong>: フォントや図形の設定は次回作成時のデフォルトとして保存</li>
            </ul>
          </section>

          <section>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>⌨️ キーボードショートカット</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px', fontSize: '14px' }}>
              <div><strong>Ctrl+C / Cmd+C</strong></div><div>コピー</div>
              <div><strong>Ctrl+V / Cmd+V</strong></div><div>ペースト</div>
              <div><strong>Delete</strong></div><div>選択中のオブジェクトを削除</div>
              <div><strong>Shift+クリック</strong></div><div>複数選択</div>
              <div><strong>Enter</strong></div><div>テキスト編集中: 改行</div>
              <div><strong>Ctrl+Enter</strong></div><div>テキスト編集確定</div>
              <div><strong>Escape</strong></div><div>テキスト編集キャンセル</div>
            </div>
          </section>
        </div>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '10px 20px',
              fontSize: '16px',
              cursor: 'pointer',
            }}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;