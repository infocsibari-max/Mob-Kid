# Desk Skip Button (Raspberry Pi + Spotify Soloist)

Turn a single physical push button on a Raspberry Pi into a **next / previous track** controller for Spotify using **Spotify Soloist** ([official docs](https://developer.spotify.com/documentation/soloist)).

- **Short press** (under 0.6 s): sends `{"type": "command", "command": "skip_next"}`
- **Long press** (0.6 s or more): sends `{"type": "command", "command": "skip_prev"}`
- **Live feedback:** prints `track_changed` events and logs any `error` frames.

---

## 1. Hardware & Wiring

You need:
- A Raspberry Pi running **64-bit Raspberry Pi OS** with speakers or headphones connected.
- One momentary push button and two jumper wires.

Wire the button between **GPIO17** and **GND** (no external resistor is needed — the script enables the internal pull-up):

```
Raspberry Pi GPIO Header
  Physical Pin 11 (GPIO17)  ----[ Push Button ]----  Physical Pin 9 (GND)
```

*(Any ground pin works, such as pin 6, 9, 14, or 20.)*

---

## 2. Set Up Spotify Soloist

1. **Create a Soloist API key**
   - Go to [https://developer.spotify.com/dashboard/soloist](https://developer.spotify.com/dashboard/soloist) (requires **Spotify Premium**).
   - Copy your API key. Keep it in the `SOLOIST_API_KEY` environment variable and **never hard-code it**.

2. **Download the Soloist binary (Linux ARM64)**
   - Download the **Linux ARM64** build from the official Spotify Soloist downloads page (do not bundle or redistribute the binary).
   - Place it on your Pi at `/home/pi/soloist/soloist` and make it executable:
     ```bash
     mkdir -p ~/soloist
     mv ~/Downloads/soloist ~/soloist/soloist
     chmod +x ~/soloist/soloist
     ```

3. **Run Soloist manually to verify**
   ```bash
   export SOLOIST_API_KEY="your_api_key_here"
   ~/soloist/soloist --device-name "Desk Skip Button" --api-key "$SOLOIST_API_KEY" --ws 127.0.0.1:9090
   ```

4. **Pair with the Spotify app**
   - Open Spotify on a phone or computer connected to the **same network** as the Pi.
   - Tap the **Connect to a device** icon and select **Desk Skip Button**.
   - Start playing a track and confirm audio plays from the Pi.

> **Security note:** Always keep `--ws 127.0.0.1:9090`. Soloist's local WebSocket API has **no authentication**, so it must never be bound to `0.0.0.0` or exposed to your network.

---

## 3. Set Up the Button Script

Copy this folder (`desk-skip-button`) to `/home/pi/desk-skip-button`, then run:

```bash
cd ~/desk-skip-button
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Test it while Soloist is running in another terminal:

```bash
python button.py
```

Press the button:
- A quick tap sends `skip_next`.
- Holding for at least `0.6` seconds sends `skip_prev`.
- Track changes print directly to the console (`Now playing: ...`).

---

## 4. Run Automatically at Boot (`systemd`)

1. **Create the protected Soloist env file**
   ```bash
   sudo tee /etc/soloist.env > /dev/null << 'EOF'
   SOLOIST_API_KEY=your_api_key_here
   EOF
   sudo chmod 600 /etc/soloist.env
   ```
   *(If your Linux username is not `pi`, replace `pi` and `/home/pi` in both `.service` files and the commands above.)*

2. **Install and enable both services**
   ```bash
   sudo cp ~/desk-skip-button/soloist.service /etc/systemd/system/
   sudo cp ~/desk-skip-button/skip-button.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now soloist.service
   sudo systemctl enable --now skip-button.service
   ```

3. **Check live logs**
   ```bash
   journalctl -u soloist.service -f
   journalctl -u skip-button.service -f
   ```

---

## 5. Troubleshooting

### Not paired (no audio / commands do nothing)
- Open the Spotify app on the same local network, tap **Connect to a device**, and choose **Desk Skip Button**.
- Remember that a `command_result` frame from Soloist only means the command was dispatched — watch the console for `error` messages if playback does not respond.

### API key missing or rejected
- Confirm `SOLOIST_API_KEY` is exported in your terminal (for manual runs) or present in `/etc/soloist.env` with no extra quotes or spaces (for `systemd`).
- Check that the Spotify account owning the key has an active **Spotify Premium** subscription.

### Build expired (exit code `10`)
- Spotify Soloist builds expire after **90 days** and exit with status code `10`.
- `soloist.service` sets `RestartPreventExitStatus=10` so it will not loop forever when expired.
- Re-download the latest Linux ARM64 build from the official Spotify Soloist downloads page, replace `/home/pi/soloist/soloist`, run `chmod +x ~/soloist/soloist`, and restart with:
  ```bash
  sudo systemctl restart soloist.service
  ```

### Button script cannot connect
- Confirm Soloist is running with `--ws 127.0.0.1:9090` (`systemctl status soloist.service`).
- `button.py` automatically retries every 3 seconds without crashing, so once Soloist starts it reconnects on its own.
