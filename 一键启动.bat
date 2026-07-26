@echo off
chcp 65001 >nul
title 听音训练 - 一键启动

echo ================================
echo   听音训练系统 - 正在启动...
echo ================================
echo.

:: 检测 Python 环境
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Python，请先安装 Python 3！
    echo 下载地址：https://www.python.org/downloads/
    pause
    exit /b 1
)
echo [√] Python 环境已就绪

:: 安装依赖
echo.
echo [1/3] 正在检查并安装依赖...
pip install -r requirements.txt -q
if errorlevel 1 (
    echo [警告] 依赖安装出现问题，尝试继续启动...
) else (
    echo [√] 依赖安装完成
)

:: 启动 Flask 服务器（在新窗口中运行）
echo.
echo [2/3] 正在启动服务器...
start "听音训练服务器" python app.py

:: 等待服务器就绪
echo [3/3] 正在打开浏览器...
timeout /t 3 /nobreak >nul

:: 打开浏览器
start http://127.0.0.1:5000

echo.
echo ================================
echo   启动完成！浏览器已打开训练页面
echo   训练页面：http://127.0.0.1:5000
echo.
echo   提示：关闭服务器窗口即可停止服务
echo ================================
echo.
pause
