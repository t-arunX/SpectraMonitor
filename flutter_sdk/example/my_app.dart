import 'package:flutter/material.dart';

void main() {
  runApp(MyApp());
}

class MyApp extends StatefulWidget {
  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text("Button Click Sample")),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text("Button clicked:",
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
              Text(
                "$count times",
                style: TextStyle(fontSize: 26),
              ),
              SizedBox(height: 20),
              ElevatedButton(
                onPressed: () {
                  setState(() => count++);
                },
                child: Text("Click Me"),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
