import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { PrimaryButton } from '@/components/PrimaryButton';

interface RazorpayModalProps {
  visible: boolean;
  amountInRupees: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (paymentId: string) => void;
  onFailure: (message: string) => void;
  onClose: () => void;
}

interface CheckoutMessage {
  type: 'success' | 'failed' | 'dismissed';
  paymentId?: string;
  message?: string;
}

export function RazorpayModal({
  visible,
  amountInRupees,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onFailure,
  onClose,
}: RazorpayModalProps) {
  const razorpayKey = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ?? '';

  useEffect(() => {
    if (visible && !razorpayKey) {
      onFailure(
        'Razorpay test key is missing. Add EXPO_PUBLIC_RAZORPAY_KEY_ID in .env or choose Cash on Delivery.'
      );
    }
  }, [visible, razorpayKey, onFailure]);

  const checkoutHtml = useMemo(() => {
    if (!razorpayKey) return '';

    const options = {
      key: razorpayKey,
      amount: Math.round(amountInRupees * 100),
      currency: 'INR',
      name: 'Food Delivery App',
      description: 'Food Order Payment (Test Mode)',
      prefill: {
        name: customerName,
        email: customerEmail,
        contact: customerPhone,
      },
      theme: {
        color: '#F97316',
      },
    };

    const serializedOptions = JSON.stringify(options);

    return `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        margin: 0;
        background: #F9FAFB;
        color: #101828;
      }
      .status {
        font-size: 14px;
        color: #667085;
      }
    </style>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  </head>
  <body>
    <p class="status">Opening Razorpay Test Checkout...</p>
    <script>
      (function () {
        function send(payload) {
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(payload));
          }
        }

        if (typeof Razorpay === 'undefined') {
          send({ type: 'failed', message: 'Could not load Razorpay checkout. Check your internet connection.' });
          return;
        }

        var options = ${serializedOptions};
        options.handler = function (response) {
          send({ type: 'success', paymentId: response.razorpay_payment_id });
        };
        options.modal = {
          ondismiss: function () {
            send({ type: 'dismissed', message: 'Payment was cancelled. Your cart items are saved.' });
          }
        };

        var rzp = new Razorpay(options);
        rzp.on('payment.failed', function (response) {
          var reason = (response && response.error && response.error.description)
            ? response.error.description
            : 'Payment failed. Please try again.';
          send({ type: 'failed', message: reason });
        });
        rzp.open();
      })();
    </script>
  </body>
</html>`;
  }, [
    razorpayKey,
    amountInRupees,
    customerName,
    customerEmail,
    customerPhone,
  ]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data) as CheckoutMessage;
      if (payload.type === 'success' && payload.paymentId) {
        onSuccess(payload.paymentId);
        return;
      }
      onFailure(
        payload.message || 'Payment could not be completed. Cart was kept.'
      );
    } catch {
      onFailure('Unexpected payment response. Your cart items are saved.');
    }
  };

  if (!visible || !razorpayKey) {
    return null;
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Razorpay Test Payment</Text>
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            accessibilityLabel="Close payment modal">
            <Ionicons name="close" size={24} color="#101828" />
          </Pressable>
        </View>

        {Platform.OS === 'web' ? (
          <View style={styles.webFallback}>
            <Text style={styles.webTitle}>
              Razorpay WebView Checkout is for iOS/Android
            </Text>
            <Text style={styles.webBody}>
              Test Razorpay on your phone in Expo Go, or choose Cash on Delivery
              to place an order on web.
            </Text>
            <PrimaryButton title="Close" onPress={onClose} />
          </View>
        ) : (
          <WebView
            originWhitelist={['*']}
            source={{
              html: checkoutHtml,
              baseUrl: 'https://checkout.razorpay.com',
            }}
            javaScriptEnabled
            domStorageEnabled
            onMessage={handleMessage}
            onError={() =>
              onFailure(
                'Could not load Razorpay checkout. Check your connection and try again.'
              )
            }
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 52,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EAECF0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  webFallback: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 16,
  },
  webTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  webBody: {
    fontSize: 14,
    color: '#667085',
  },
});
