const image = (name: string) => `${import.meta.env.BASE_URL}p42/${name}`;

export default function P42Page() {
    return (
        <main className="p42-page">
            <div className="content">
                <p>
                    改键请打开在线软件:
                    <br />
                    <a href="https://vial.rocks/" target="_blank" rel="noopener noreferrer">
                        https://vial.rocks/
                    </a>
                </p>

                <p>此图为第三层的按键解释</p>
                <p>VIAL 和上图对应关系</p>
                <p>
                    <img src={image("image002.jpg")} alt="键盘示意图" />
                </p>
                <p>
                    <img src={image("image004.jpg")} alt="键盘示意图" />
                </p>
                <p>
                    <img src={image("image006.jpg")} alt="截图" />
                </p>

                <p>重点 -&gt; 新PCB到手以后第一件事清除所有已有配对:</p>
                <p>
                    <span className="highlight-pink">
                        FN+left+D &nbsp; --- 按住3秒以上清除蓝牙配对信息
                    </span>
                </p>
                <p>
                    <strong className="highlight">蓝牙相关 FN 默认为 MO(1)</strong>
                </p>

                <div style={{ margin: 0 }}>
                    <p style={{ margin: 0 }}>
                        FN + left + Q：蓝牙通道1 (BLE1) -- 当前通道
                        <span className="highlight">按住3秒以上</span>清除已有配对
                    </p>
                    <p style={{ margin: 0 }}>
                        FN + left + W：蓝牙通道2 (BLE2) -- 当前通道按
                        <span className="highlight">住3秒以上</span>清除已有配对
                    </p>
                    <p style={{ margin: 0 }}>
                        FN + left + E：蓝牙通道3 (BLE3) -- 当前通道按
                        <span className="highlight">住3秒以上</span>清除已有配对
                    </p>
                </div>

                <p>
                    FN + ESC : 进入刷机模式(短按)
                    <br />
                    FN + ESC :{" "}
                    <span className="highlight">恢复出厂模式-长按3秒以上</span>,收到货第一次使用请执行一次
                </p>

                <p>
                    <strong className="highlight">2.4G相关</strong>
                </p>
                <p>FN + left + R：2.4G连接 (2.4G)</p>

                <p>
                    <strong className="highlight">灯效相关</strong>
                </p>
                <p>FN+D: 打开或者关闭灯效</p>
                <p>FN+S: 切换灯效</p>
            </div>
        </main>
    );
}
